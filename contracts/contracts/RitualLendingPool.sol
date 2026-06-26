// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract RitualLendingPool {
    uint256 public constant PRECISION = 1e18;
    uint256 public constant BLOCKS_PER_YEAR = 90_000_000;
    uint256 public constant BLOCKS_PER_DAY = 246857;
    uint256 public constant POINTS_PRECISION = 1000;

    address constant HTTP_PRECOMPILE = 0x0000000000000000000000000000000000000801;
    address constant RITUAL_WALLET   = 0x532F0dF0896F353d8C3DD8cc134e8129DA2a3948;

    address public owner;
    address public executor;
    uint256 public collateralFactor = 7500;
    uint256 public liquidationThreshold = 8250;
    uint256 public liquidationBonus = 500;
    uint256 public reserveFactor = 1000;
    uint256 public baseRatePerBlock = 22222222222;
    uint256 public slopePerBlock = 0;

    uint256 public totalDeposits;
    uint256 public totalBorrows;
    uint256 public totalReserves;
    uint256 public depositIndex;
    uint256 public borrowIndex;
    uint256 public lastUpdateBlock;
    uint256 public price;

    mapping(address => uint256) public userDeposit;
    mapping(address => uint256) public userBorrow;
    mapping(address => bool)    public hasPosition;
    mapping(address => uint256) public userPoints;
    mapping(address => uint256) public userPointsBlock;

    event Deposited(address indexed user, uint256 amount, uint256 shares);
    event Withdrawn(address indexed user, uint256 amount, uint256 shares);
    event Borrowed(address indexed user, uint256 amount, uint256 borrowShares);
    event Repaid(address indexed user, address indexed repayer, uint256 amount);
    event Liquidated(address indexed user, address indexed liquidator, uint256 debtRepaid, uint256 collateralSeized);
    event InterestAccrued(uint256 borrowIndex, uint256 depositIndex, uint256 borrowRate, uint256 depositRate);
    event PriceUpdated(uint256 price);
    event PriceFetchSubmitted(address indexed executor);
    event ConfigUpdated(string param, uint256 value);
    event ExecutorUpdated(address indexed oldExecutor, address indexed newExecutor);
    event ReserveWithdrawn(uint256 amount);
    event PointsAccrued(address indexed user, uint256 points, uint256 totalPoints);

    modifier onlyOwner() { require(msg.sender == owner, "only owner"); _; }
    modifier updateBefore() { accrueInterest(); _; }

    constructor(address _executor) {
        owner = msg.sender;
        executor = _executor;
        depositIndex = PRECISION;
        borrowIndex = PRECISION;
        lastUpdateBlock = block.number;
    }

    function setExecutor(address _executor) external onlyOwner {
        emit ExecutorUpdated(executor, _executor);
        executor = _executor;
    }

    function setCollateralFactor(uint256 _cf) external onlyOwner {
        require(_cf <= 9000, "max 90%");
        collateralFactor = _cf;
        emit ConfigUpdated("collateralFactor", _cf);
    }

    function setLiquidationThreshold(uint256 _lt) external onlyOwner {
        require(_lt <= 9500, "max 95%");
        liquidationThreshold = _lt;
        emit ConfigUpdated("liquidationThreshold", _lt);
    }

    function setLiquidationBonus(uint256 _lb) external onlyOwner {
        require(_lb <= 1500, "max 15%");
        liquidationBonus = _lb;
        emit ConfigUpdated("liquidationBonus", _lb);
    }

    function withdrawReserves(uint256 _amount) external onlyOwner {
        require(_amount <= totalReserves, "insufficient reserves");
        totalReserves -= _amount;
        payable(owner).transfer(_amount);
        emit ReserveWithdrawn(_amount);
    }

    function depositFees(uint256 lockDuration) external payable onlyOwner {
        (bool ok, ) = RITUAL_WALLET.call{value: msg.value}(
            abi.encodeWithSignature("deposit(uint256)", lockDuration)
        );
        require(ok, "deposit failed");
    }

    receive() external payable {}

    function accrueInterest() public {
        uint256 blocksSinceLastUpdate = block.number - lastUpdateBlock;
        if (blocksSinceLastUpdate == 0) return;
        if (totalBorrows == 0) { lastUpdateBlock = block.number; return; }

        uint256 utilization = totalDeposits > 0 ? totalBorrows * PRECISION / totalDeposits : 0;
        uint256 borrowRate = baseRatePerBlock + (slopePerBlock * utilization / PRECISION);
        uint256 depositRate = 0; // depositors earn 0%
        // depositRate stays 0

        uint256 borrowInterest = totalBorrows * borrowRate * blocksSinceLastUpdate / PRECISION / PRECISION;
        if (borrowInterest > 0) {
            totalBorrows += borrowInterest;
            totalReserves += borrowInterest * reserveFactor / 10000;
            borrowIndex = borrowIndex * (PRECISION + borrowRate * blocksSinceLastUpdate / PRECISION) / PRECISION;
            depositIndex = depositIndex * (PRECISION + depositRate * blocksSinceLastUpdate / PRECISION) / PRECISION;
        }
        lastUpdateBlock = block.number;
        emit InterestAccrued(borrowIndex, depositIndex, borrowRate, depositRate);
    }

    function deposit() external payable updateBefore {
        _accruePoints(msg.sender);
        require(msg.value > 0, "amount > 0");
        uint256 shares = msg.value * PRECISION / depositIndex;
        userDeposit[msg.sender] += shares;
        totalDeposits += msg.value;
        hasPosition[msg.sender] = true;
        emit Deposited(msg.sender, msg.value, shares);
    }

    function withdraw(uint256 shareAmount) external updateBefore {
        _accruePoints(msg.sender);
        require(shareAmount > 0, "amount > 0");
        require(userDeposit[msg.sender] >= shareAmount, "insufficient shares");
        uint256 rawAmount = shareAmount * depositIndex / PRECISION;
        require(rawAmount <= address(this).balance, "insufficient liquidity");
        require(_isHealthyAfterWithdraw(msg.sender, rawAmount), "would breach LTV");
        userDeposit[msg.sender] -= shareAmount;
        totalDeposits -= rawAmount;
        payable(msg.sender).transfer(rawAmount);
        emit Withdrawn(msg.sender, rawAmount, shareAmount);
    }

    function borrow(uint256 amount) external updateBefore {
        _accruePoints(msg.sender);
        require(amount > 0, "amount > 0");
        require(price > 0, "price not set");
        require(amount <= address(this).balance, "insufficient liquidity");
        uint256 userDepositUSD = getUserDepositUSD(msg.sender);
        uint256 userBorrowUSD  = getUserBorrowUSD(msg.sender);
        uint256 newBorrowUSD   = amount * price / 1e8;
        require(userDepositUSD * collateralFactor / 10000 >= userBorrowUSD + newBorrowUSD, "LTV exceeded");
        uint256 borrowShares = amount * PRECISION / borrowIndex;
        userBorrow[msg.sender] += borrowShares;
        totalBorrows += amount;
        hasPosition[msg.sender] = true;
        payable(msg.sender).transfer(amount);
        emit Borrowed(msg.sender, amount, borrowShares);
    }

    function repay() external payable updateBefore {
        _accruePoints(msg.sender);
        require(msg.value > 0, "amount > 0");
        uint256 borrowBalance = getUserBorrowBalance(msg.sender);
        uint256 repayAmount = msg.value > borrowBalance ? borrowBalance : msg.value;
        uint256 repayShares = repayAmount * PRECISION / borrowIndex;
        require(userBorrow[msg.sender] >= repayShares, "repay too much");
        userBorrow[msg.sender] -= repayShares;
        totalBorrows -= repayAmount;
        if (msg.value > repayAmount) payable(msg.sender).transfer(msg.value - repayAmount);
        emit Repaid(msg.sender, msg.sender, repayAmount);
    }

    function repayFor(address user) external payable updateBefore {
        _accruePoints(user);
        _accruePoints(msg.sender);
        require(msg.value > 0, "amount > 0");
        uint256 borrowBalance = getUserBorrowBalance(user);
        uint256 repayAmount = msg.value > borrowBalance ? borrowBalance : msg.value;
        uint256 repayShares = repayAmount * PRECISION / borrowIndex;
        require(userBorrow[user] >= repayShares, "repay too much");
        userBorrow[user] -= repayShares;
        totalBorrows -= repayAmount;
        if (msg.value > repayAmount) payable(msg.sender).transfer(msg.value - repayAmount);
        emit Repaid(user, msg.sender, repayAmount);
    }

    function liquidate(address user) external payable updateBefore {
        require(price > 0, "price not set");
        require(_isUnhealthy(user), "position healthy");
        uint256 borrowBalance = getUserBorrowBalance(user);
        uint256 debtToRepay = msg.value > borrowBalance ? borrowBalance : msg.value;
        require(debtToRepay > 0, "no debt to repay");
        uint256 seizeUSD = debtToRepay * price / 1e8;
        seizeUSD = seizeUSD * (10000 + liquidationBonus) / 10000;
        uint256 seizeRITUAL = seizeUSD * 1e8 / price;
        uint256 userDepositRaw = userDeposit[user] * depositIndex / PRECISION;
        if (seizeRITUAL > userDepositRaw) seizeRITUAL = userDepositRaw;
        uint256 seizeShares = seizeRITUAL * PRECISION / depositIndex;
        userDeposit[user] -= seizeShares;
        totalDeposits -= seizeRITUAL;
        uint256 repayShares = debtToRepay * PRECISION / borrowIndex;
        userBorrow[user] -= repayShares;
        totalBorrows -= debtToRepay;
        payable(msg.sender).transfer(seizeRITUAL);
        if (msg.value > debtToRepay) payable(msg.sender).transfer(msg.value - debtToRepay);
        emit Liquidated(user, msg.sender, debtToRepay, seizeRITUAL);
    }

    function fetchPrice(address executorAddr) external onlyOwner {
        require(executorAddr != address(0), "executor required");
        bytes memory input = abi.encode(
            executorAddr, new bytes[](0), uint256(100), new bytes[](0), bytes(""),
            "https://api.coingecko.com/api/v3/simple/price?ids=ritual&vs_currencies=usd",
            uint8(1), new string[](0), new string[](0), bytes(""),
            uint256(0), uint8(0), false
        );
        (bool ok,) = HTTP_PRECOMPILE.call(input);
        require(ok, "HTTP precompile failed");
        emit PriceFetchSubmitted(executorAddr);
    }

    function setPrice(uint256 _price) external onlyOwner {
        require(_price > 0, "invalid price");
        price = _price;
        emit PriceUpdated(_price);
    }

    function scheduledAccrue(uint256) external {
        require(msg.sender == address(this), "only self");
        accrueInterest();
    }

    function encodeAccrueData() external pure returns (bytes memory) {
        return abi.encodeWithSelector(this.scheduledAccrue.selector, uint256(0));
    }

    function getUserDepositBalance(address user) public view returns (uint256) {
        return userDeposit[user] * depositIndex / PRECISION;
    }

    function getUserBorrowBalance(address user) public view returns (uint256) {
        return userBorrow[user] * borrowIndex / PRECISION;
    }

    function getUserDepositUSD(address user) public view returns (uint256) {
        return getUserDepositBalance(user) * price / 1e8;
    }

    function getUserBorrowUSD(address user) public view returns (uint256) {
        return getUserBorrowBalance(user) * price / 1e8;
    }

    function getUserLTV(address user) external view returns (uint256) {
        uint256 d = getUserDepositUSD(user);
        if (d == 0) return 0;
        uint256 b = getUserBorrowUSD(user);
        if (b == 0) return 0;
        return b * 10000 / d;
    }

    function isHealthy(address user) external view returns (bool) {
        return !_isUnhealthy(user);
    }

    function _isHealthyAfterWithdraw(address user, uint256 w) internal view returns (bool) {
        uint256 b = getUserBorrowBalance(user);
        if (b == 0) return true;
        uint256 d = getUserDepositBalance(user);
        if (d <= w) return false;
        uint256 afterVal = (d - w) * price / 1e8;
        uint256 bUSD = b * price / 1e8;
        if (afterVal == 0) return false;
        return bUSD * 10000 / afterVal <= collateralFactor;
    }

    function _isUnhealthy(address user) internal view returns (bool) {
        uint256 d = getUserDepositUSD(user);
        if (d == 0) return true;
        uint256 b = getUserBorrowUSD(user);
        if (b == 0) return false;
        return b * 10000 / d > liquidationThreshold;
    }

    function utilizationRate() external view returns (uint256) {
        if (totalDeposits == 0) return 0;
        return totalBorrows * PRECISION / totalDeposits;
    }

    function getBorrowAPR() external view returns (uint256) {
        uint256 u = totalDeposits > 0 ? totalBorrows * PRECISION / totalDeposits : 0;
        uint256 r = baseRatePerBlock + (slopePerBlock * u / PRECISION);
        return r * BLOCKS_PER_YEAR * 100 / PRECISION;
    }

    function getDepositAPR() external view returns (uint256) {
        uint256 u = totalDeposits > 0 ? totalBorrows * PRECISION / totalDeposits : 0;
        if (u == 0) return 0;
        uint256 br = baseRatePerBlock + (slopePerBlock * u / PRECISION);
        uint256 dr = br * u / PRECISION;
        dr = dr * (PRECISION - reserveFactor * PRECISION / 10000) / PRECISION;
        return dr * BLOCKS_PER_YEAR * 100 / PRECISION;
    }

    function availableLiquidity() external view returns (uint256) {
        return address(this).balance;
    }
    function _accruePoints(address user) internal {
        uint256 bal = userDeposit[user];
        if (bal == 0) {
            userPointsBlock[user] = block.number;
            return;
        }
        uint256 blocksSince = block.number - userPointsBlock[user];
        if (blocksSince == 0) return;
        uint256 depositBalance = bal * depositIndex / PRECISION;
        uint256 earned = depositBalance * blocksSince * POINTS_PRECISION / BLOCKS_PER_DAY / PRECISION;
        if (earned > 0) {
            userPoints[user] += earned;
            emit PointsAccrued(user, earned, userPoints[user]);
        }
        userPointsBlock[user] = block.number;
    }

    function getUserPoints(address user) external view returns (uint256) {
        uint256 bal = userDeposit[user];
        uint256 total = userPoints[user];
        if (bal > 0) {
            uint256 blocksSince = block.number - userPointsBlock[user];
            uint256 depositBalance = bal * depositIndex / PRECISION;
            uint256 pending = depositBalance * blocksSince * POINTS_PRECISION / BLOCKS_PER_DAY / PRECISION;
            total += pending;
        }
        return total;
    }
}
