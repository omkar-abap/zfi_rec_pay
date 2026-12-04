sap.ui.define([
    "sap/fe/test/JourneyRunner",
	"zfirecpay/test/integration/pages/UploadList.gen",
	"zfirecpay/test/integration/pages/UploadObjectPage.gen",
	"zfirecpay/test/integration/pages/PreviewRowObjectPage.gen"
], function (JourneyRunner, UploadListGenerated, UploadObjectPageGenerated, PreviewRowObjectPageGenerated) {
    'use strict';

    const runner = new JourneyRunner({
        launchUrl: sap.ui.require.toUrl('zfirecpay') + '/test/flp.html#app-preview',
        pages: {
			onTheUploadListGenerated: UploadListGenerated,
			onTheUploadObjectPageGenerated: UploadObjectPageGenerated,
			onThePreviewRowObjectPageGenerated: PreviewRowObjectPageGenerated
        },
        async: true
    });

    return runner;
});

