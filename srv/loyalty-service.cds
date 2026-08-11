using loyalty as db from '../db/schema';

@path: '/odata/v4/loyalty'
service LoyaltyService {

    entity Customers
        as projection on db.Customers
        actions {

            action recordPurchase(
                channel : String,
                amount  : Decimal(10,2)
            ) returns Transactions;

            action redeemPoints(
                pointsUsed : Integer,
                remarks    : String
            ) returns Redemptions;
        };

    @readonly
    entity Transactions
        as projection on db.Transactions;

    @readonly
    entity Redemptions
        as projection on db.Redemptions;

    entity RewardPolicies
        as projection on db.RewardPolicies;
}