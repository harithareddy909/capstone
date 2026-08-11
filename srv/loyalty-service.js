const cds = require('@sap/cds');

module.exports = cds.service.impl(function () {

    const {
        Customers,
        Transactions,
        Redemptions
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
    // RECORD PURCHASE
    // BOUND ACTION OF CUSTOMERS
    // =========================================================

    this.on(
        'recordPurchase',
        'Customers',
        async (req) => {

            const {
                channel,
                amount
            } = req.data;


            // -------------------------------------------------
            // Get selected Customer
            // -------------------------------------------------

            const customerID =
                req.params[0].ID;


            // -------------------------------------------------
            // Validate Channel
            // -------------------------------------------------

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


            // -------------------------------------------------
            // Validate Amount
            // -------------------------------------------------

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


            // -------------------------------------------------
            // Find Customer
            // -------------------------------------------------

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


            // -------------------------------------------------
            // Calculate Points
            // -------------------------------------------------

            const pointsEarned =
                calculatePoints(
                    channel,
                    amount
                );


            // -------------------------------------------------
            // Create Transaction
            // -------------------------------------------------

            const transaction = {

                ID:
                    cds.utils.uuid(),

                customer_ID:
                    customerID,

                channel:
                    channel,

                amount:
                    amount,

                txnDate:
                    new Date().toISOString(),

                pointsEarned:
                    pointsEarned
            };


            await INSERT
                .into(Transactions)
                .entries(transaction);


            // -------------------------------------------------
            // Update Customer Points
            // -------------------------------------------------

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


            // -------------------------------------------------
            // Return Transaction
            // -------------------------------------------------

            return transaction;
        }
    );


    // =========================================================
    // REDEEM POINTS
    // BOUND ACTION OF CUSTOMERS
    // =========================================================

    this.on(
        'redeemPoints',
        'Customers',
        async (req) => {

            const {
                pointsUsed,
                remarks
            } = req.data;


            // -------------------------------------------------
            // Get selected Customer
            // -------------------------------------------------

            const customerID =
                req.params[0].ID;


            // -------------------------------------------------
            // Validate Points
            // -------------------------------------------------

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


            // -------------------------------------------------
            // Find Customer
            // -------------------------------------------------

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


            // -------------------------------------------------
            // Available Points
            // -------------------------------------------------

            const availablePoints =
                Number(customer.totalPoints || 0);


            // -------------------------------------------------
            // Check Available Points
            // -------------------------------------------------

            if (points > availablePoints) {
                return req.error(
                    400,
                    `Insufficient points. Available points: ${availablePoints}`
                );
            }


            // -------------------------------------------------
            // Calculate Remaining Points
            // -------------------------------------------------

            const remainingPoints =
                availablePoints - points;


            const newTier =
                calculateTier(remainingPoints);


            // -------------------------------------------------
            // Create Redemption
            // -------------------------------------------------

            const redemption = {

                ID:
                    cds.utils.uuid(),

                customer_ID:
                    customerID,

                pointsUsed:
                    points,

                redeemDate:
                    new Date().toISOString(),

                remarks:
                    remarks ||
                    'Reward Redemption'
            };


            await INSERT
                .into(Redemptions)
                .entries(redemption);


            // -------------------------------------------------
            // Update Customer
            // -------------------------------------------------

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


            // -------------------------------------------------
            // Return Redemption
            // -------------------------------------------------

            return redemption;
        }
    );

});