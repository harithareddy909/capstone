const cds = require('@sap/cds');

module.exports = cds.service.impl(function () {

    const {
        Customers,
        Transactions,
        Redemptions,
        RewardPolicies
    } = cds.entities('loyalty');


    // =========================================================
    // POINT CALCULATION
    // =========================================================

    function calculatePoints(channel, amount) {

        const value = Number(amount);

        if (channel === 'Online') {
            // Online: 10 points for every ₹100
            return Math.floor(value * 0.10);
        }

        if (channel === 'Store') {
            // Store: 5 points for every ₹100
            return Math.floor(value * 0.05);
        }

        return 0;
    }


    // =========================================================
    // CUSTOMER TIER
    // =========================================================

    function calculateTier(points) {

        const value = Number(points);

        if (value >= 1000) {
            return 'Gold';
        }

        if (value >= 500) {
            return 'Silver';
        }

        return 'Bronze';
    }


    // =========================================================
    // CREATE TRANSACTION
    // =========================================================

    this.before('CREATE', 'Transactions', async (req) => {

        if (!req.data.customer_ID) {
            return req.error(
                400,
                'Customer is required'
            );
        }

        if (!req.data.channel) {
            return req.error(
                400,
                'Channel is required'
            );
        }

        if (req.data.amount === undefined || req.data.amount === null) {
            return req.error(
                400,
                'Amount is required'
            );
        }

        if (Number(req.data.amount) <= 0) {
            return req.error(
                400,
                'Amount must be greater than zero'
            );
        }

        if (
            req.data.channel !== 'Online' &&
            req.data.channel !== 'Store'
        ) {
            return req.error(
                400,
                'Channel must be Online or Store'
            );
        }


        // Check customer
        const customer = await SELECT.one
            .from(Customers)
            .where({
                ID: req.data.customer_ID
            });

        if (!customer) {
            return req.error(
                404,
                'Customer not found'
            );
        }


        // Calculate points automatically
        req.data.pointsEarned =
            calculatePoints(
                req.data.channel,
                req.data.amount
            );


        // Set transaction date
        if (!req.data.txnDate) {
            req.data.txnDate =
                new Date().toISOString();
        }
    });


    // =========================================================
    // AFTER TRANSACTION CREATED
    // UPDATE CUSTOMER POINTS
    // =========================================================

    this.after('CREATE', 'Transactions', async (transaction) => {

        const customer = await SELECT.one
            .from(Customers)
            .where({
                ID: transaction.customer_ID
            });

        if (!customer) {
            return;
        }


        const oldPoints =
            Number(customer.totalPoints || 0);

        const earnedPoints =
            Number(transaction.pointsEarned || 0);

        const newPoints =
            oldPoints + earnedPoints;


        const newTier =
            calculateTier(newPoints);


        await UPDATE(Customers)
            .set({
                totalPoints: newPoints,
                tier: newTier
            })
            .where({
                ID: customer.ID
            });
    });


    // =========================================================
    // CREATE REDEMPTION
    // =========================================================

    this.before('CREATE', 'Redemptions', async (req) => {

        if (!req.data.customer_ID) {
            return req.error(
                400,
                'Customer is required'
            );
        }

        if (
            req.data.pointsUsed === undefined ||
            req.data.pointsUsed === null
        ) {
            return req.error(
                400,
                'Points used is required'
            );
        }


        const pointsUsed =
            Number(req.data.pointsUsed);


        if (!Number.isInteger(pointsUsed)) {
            return req.error(
                400,
                'Points used must be a whole number'
            );
        }


        if (pointsUsed <= 0) {
            return req.error(
                400,
                'Points used must be greater than zero'
            );
        }


        // Find customer
        const customer = await SELECT.one
            .from(Customers)
            .where({
                ID: req.data.customer_ID
            });


        if (!customer) {
            return req.error(
                404,
                'Customer not found'
            );
        }


        const availablePoints =
            Number(customer.totalPoints || 0);


        // Prevent negative points
        if (pointsUsed > availablePoints) {

            return req.error(
                400,
                `Insufficient points. Available points: ${availablePoints}`
            );
        }


        // Set redemption date
        if (!req.data.redeemDate) {

            req.data.redeemDate =
                new Date().toISOString();
        }


        // Default remarks
        if (!req.data.remarks) {

            req.data.remarks =
                'Reward Redemption';
        }
    });


    // =========================================================
    // AFTER REDEMPTION CREATED
    // UPDATE CUSTOMER POINTS
    // =========================================================

    this.after('CREATE', 'Redemptions', async (redemption) => {

        const customer = await SELECT.one
            .from(Customers)
            .where({
                ID: redemption.customer_ID
            });


        if (!customer) {
            return;
        }


        const oldPoints =
            Number(customer.totalPoints || 0);

        const usedPoints =
            Number(redemption.pointsUsed || 0);


        const newPoints =
            oldPoints - usedPoints;


        // Safety check
        const finalPoints =
            Math.max(0, newPoints);


        const newTier =
            calculateTier(finalPoints);


        await UPDATE(Customers)
            .set({
                totalPoints: finalPoints,
                tier: newTier
            })
            .where({
                ID: customer.ID
            });
    });


    // =========================================================
    // RECORD PURCHASE ACTION
    // =========================================================

    this.on('recordPurchase', async (req) => {

        const {
            customerID,
            channel,
            amount
        } = req.data;


        // Validate customer
        if (!customerID) {

            return req.error(
                400,
                'Customer is required'
            );
        }


        // Validate channel
        if (!channel) {

            return req.error(
                400,
                'Channel is required'
            );
        }


        if (
            channel !== 'Online' &&
            channel !== 'Store'
        ) {

            return req.error(
                400,
                'Channel must be Online or Store'
            );
        }


        // Validate amount
        if (
            amount === undefined ||
            amount === null
        ) {

            return req.error(
                400,
                'Amount is required'
            );
        }


        if (Number(amount) <= 0) {

            return req.error(
                400,
                'Amount must be greater than zero'
            );
        }


        // Find customer
        const customer = await SELECT.one
            .from(Customers)
            .where({
                ID: customerID
            });


        if (!customer) {

            return req.error(
                404,
                'Customer not found'
            );
        }


        // Calculate points
        const pointsEarned =
            calculatePoints(
                channel,
                amount
            );


        // Create transaction
        const transaction = {

            ID: cds.utils.uuid(),

            customer_ID: customerID,

            channel: channel,

            amount: amount,

            txnDate:
                new Date().toISOString(),

            pointsEarned:
                pointsEarned
        };


        await INSERT
            .into(Transactions)
            .entries(transaction);


        // Update customer points
        const oldPoints =
            Number(customer.totalPoints || 0);


        const newPoints =
            oldPoints + pointsEarned;


        const newTier =
            calculateTier(newPoints);


        await UPDATE(Customers)
            .set({

                totalPoints:
                    newPoints,

                tier:
                    newTier

            })
            .where({
                ID: customerID
            });


        // Return transaction
        return transaction;
    });


    // =========================================================
    // REDEEM POINTS ACTION
    // =========================================================

    this.on('redeemPoints', async (req) => {

        const {
            customerID,
            pointsUsed,
            remarks
        } = req.data;


        // Validate customer
        if (!customerID) {

            return req.error(
                400,
                'Customer is required'
            );
        }


        // Validate points
        if (
            pointsUsed === undefined ||
            pointsUsed === null
        ) {

            return req.error(
                400,
                'Points used is required'
            );
        }


        const points =
            Number(pointsUsed);


        if (!Number.isInteger(points)) {

            return req.error(
                400,
                'Points used must be a whole number'
            );
        }


        if (points <= 0) {

            return req.error(
                400,
                'Points used must be greater than zero'
            );
        }


        // Find customer
        const customer = await SELECT.one
            .from(Customers)
            .where({
                ID: customerID
            });


        if (!customer) {

            return req.error(
                404,
                'Customer not found'
            );
        }


        // Available points
        const availablePoints =
            Number(customer.totalPoints || 0);


        // Prevent negative balance
        if (points > availablePoints) {

            return req.error(
                400,
                `Insufficient points. Available points: ${availablePoints}`
            );
        }


        // Calculate remaining points
        const remainingPoints =
            availablePoints - points;


        const newTier =
            calculateTier(remainingPoints);


        // Create redemption
        const redemption = {

            ID: cds.utils.uuid(),

            customer_ID:
                customerID,

            pointsUsed:
                points,

            redeemDate:
                new Date().toISOString(),

            remarks:
                remarks || 'Reward Redemption'
        };


        await INSERT
            .into(Redemptions)
            .entries(redemption);


        // Update customer
        await UPDATE(Customers)
            .set({

                totalPoints:
                    remainingPoints,

                tier:
                    newTier

            })
            .where({
                ID: customerID
            });


        // Return redemption
        return redemption;
    });

});