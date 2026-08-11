sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"com/capstone/capstone1/test/integration/pages/CustomersList.gen",
	"com/capstone/capstone1/test/integration/pages/CustomersObjectPage.gen",
	"com/capstone/capstone1/test/integration/pages/TransactionsObjectPage.gen"
], function (JourneyRunner, CustomersListGenerated, CustomersObjectPageGenerated, TransactionsObjectPageGenerated) {
    'use strict';

    const runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('com/capstone/capstone1') + '/test/flp.html#app-preview',
        pages: {
			onTheCustomersListGenerated: CustomersListGenerated,
			onTheCustomersObjectPageGenerated: CustomersObjectPageGenerated,
			onTheTransactionsObjectPageGenerated: TransactionsObjectPageGenerated
        },
        async: true
    });

    return runner;
});

