using LoyaltyService from '../../srv/loyalty-service';


// ============================================================
// CUSTOMER
// ============================================================

annotate LoyaltyService.Customers with @(
    UI.HeaderInfo : {
        TypeName : 'Customer',
        TypeNamePlural : 'Customers',

        Title : {
            $Type : 'UI.DataField',
            Value : name
        },

        Description : {
            $Type : 'UI.DataField',
            Value : email
        }
    },

    // --------------------------------------------------------
    // ACTION BUTTONS
    // --------------------------------------------------------

    UI.Identification : [
        {
            $Type : 'UI.DataFieldForAction',
            Action : 'LoyaltyService.recordPurchase',
            Label : 'Record Purchase'
        },
        {
            $Type : 'UI.DataFieldForAction',
            Action : 'LoyaltyService.redeemPoints',
            Label : 'Redeem Points'
        }
    ],

    // --------------------------------------------------------
    // CUSTOMER LIST
    // --------------------------------------------------------

    UI.LineItem : [
        {
            $Type : 'UI.DataField',
            Label : 'Name',
            Value : name
        },
        {
            $Type : 'UI.DataField',
            Label : 'Email',
            Value : email
        },
        {
            $Type : 'UI.DataField',
            Label : 'Total Points',
            Value : totalPoints
        },
        {
            $Type : 'UI.DataField',
            Label : 'Tier',
            Value : tier
        }
    ],

    UI.SelectionFields : [
        name,
        email,
        tier
    ],

    // --------------------------------------------------------
    // CUSTOMER INFORMATION
    // --------------------------------------------------------

    UI.FieldGroup #CustomerInformation : {
        $Type : 'UI.FieldGroupType',

        Data : [
            {
                $Type : 'UI.DataField',
                Label : 'Name',
                Value : name
            },
            {
                $Type : 'UI.DataField',
                Label : 'Email',
                Value : email
            },
            {
                $Type : 'UI.DataField',
                Label : 'Total Points',
                Value : totalPoints
            },
            {
                $Type : 'UI.DataField',
                Label : 'Tier',
                Value : tier
            }
        ]
    },

    // --------------------------------------------------------
    // CUSTOMER OBJECT PAGE FACETS
    // --------------------------------------------------------

    UI.Facets : [
        {
            $Type : 'UI.ReferenceFacet',
            ID : 'CustomerInformationFacet',
            Label : 'Customer Information',
            Target : '@UI.FieldGroup#CustomerInformation'
        },

        {
            $Type : 'UI.ReferenceFacet',
            ID : 'TransactionHistoryFacet',
            Label : 'Transaction History',
            Target : 'transactions/@UI.LineItem'
        },

        {
            $Type : 'UI.ReferenceFacet',
            ID : 'RedemptionHistoryFacet',
            Label : 'Redemption History',
            Target : 'redemptions/@UI.LineItem'
        }
    ]
);


// ============================================================
// TRANSACTIONS
// ============================================================

annotate LoyaltyService.Transactions with @(
    UI.HeaderInfo : {
        TypeName : 'Transaction',
        TypeNamePlural : 'Transactions',

        Title : {
            $Type : 'UI.DataField',
            Value : channel
        },

        Description : {
            $Type : 'UI.DataField',
            Value : txnDate
        }
    },

    UI.LineItem : [
        {
            $Type : 'UI.DataField',
            Label : 'Channel',
            Value : channel
        },

        {
            $Type : 'UI.DataField',
            Label : 'Amount',
            Value : amount
        },

        {
            $Type : 'UI.DataField',
            Label : 'Transaction Date',
            Value : txnDate
        },

        {
            $Type : 'UI.DataField',
            Label : 'Points Earned',
            Value : pointsEarned
        }
    ],

    UI.SelectionFields : [
        channel,
        txnDate
    ],

    UI.FieldGroup #TransactionInformation : {
        $Type : 'UI.FieldGroupType',

        Data : [
            {
                $Type : 'UI.DataField',
                Label : 'Channel',
                Value : channel
            },

            {
                $Type : 'UI.DataField',
                Label : 'Amount',
                Value : amount
            },

            {
                $Type : 'UI.DataField',
                Label : 'Transaction Date',
                Value : txnDate
            },

            {
                $Type : 'UI.DataField',
                Label : 'Points Earned',
                Value : pointsEarned
            }
        ]
    },

    UI.Facets : [
        {
            $Type : 'UI.ReferenceFacet',
            ID : 'TransactionInformationFacet',
            Label : 'Transaction Information',
            Target : '@UI.FieldGroup#TransactionInformation'
        }
    ]
);


// ============================================================
// REDEMPTIONS
// ============================================================

annotate LoyaltyService.Redemptions with @(
    UI.HeaderInfo : {
        TypeName : 'Redemption',
        TypeNamePlural : 'Redemptions',

        Title : {
            $Type : 'UI.DataField',
            Value : pointsUsed
        },

        Description : {
            $Type : 'UI.DataField',
            Value : remarks
        }
    },

    UI.LineItem : [
        {
            $Type : 'UI.DataField',
            Label : 'Points Used',
            Value : pointsUsed
        },

        {
            $Type : 'UI.DataField',
            Label : 'Redemption Date',
            Value : redeemDate
        },

        {
            $Type : 'UI.DataField',
            Label : 'Remarks',
            Value : remarks
        }
    ],

    UI.SelectionFields : [
        redeemDate
    ],

    UI.FieldGroup #RedemptionInformation : {
        $Type : 'UI.FieldGroupType',

        Data : [
            {
                $Type : 'UI.DataField',
                Label : 'Points Used',
                Value : pointsUsed
            },

            {
                $Type : 'UI.DataField',
                Label : 'Redemption Date',
                Value : redeemDate
            },

            {
                $Type : 'UI.DataField',
                Label : 'Remarks',
                Value : remarks
            }
        ]
    },

    UI.Facets : [
        {
            $Type : 'UI.ReferenceFacet',
            ID : 'RedemptionInformationFacet',
            Label : 'Redemption Information',
            Target : '@UI.FieldGroup#RedemptionInformation'
        }
    ]
);


// ============================================================
// REWARD POLICIES
// ============================================================

annotate LoyaltyService.RewardPolicies with @(
    UI.HeaderInfo : {
        TypeName : 'Reward Policy',
        TypeNamePlural : 'Reward Policies',

        Title : {
            $Type : 'UI.DataField',
            Value : name
        }
    },

    UI.LineItem : [
        {
            $Type : 'UI.DataField',
            Label : 'Policy Name',
            Value : name
        },

        {
            $Type : 'UI.DataField',
            Label : 'Channel',
            Value : channel
        },

        {
            $Type : 'UI.DataField',
            Label : 'Rupee per Point',
            Value : rupeePerPoint
        },

        {
            $Type : 'UI.DataField',
            Label : 'Points per Rupee',
            Value : pointsPerRupee
        },

        {
            $Type : 'UI.DataField',
            Label : 'Active',
            Value : active
        }
    ],

    UI.SelectionFields : [
        channel,
        active
    ]
);