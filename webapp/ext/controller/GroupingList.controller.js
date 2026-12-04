sap.ui.define([
  "sap/ui/core/mvc/ControllerExtension",
  "sap/ui/core/Icon",
  "sap/m/Dialog",
  "sap/m/Button",
  "sap/m/Text",
  "sap/m/Title",
  "sap/m/VBox",
  "sap/m/MessageStrip",
  "sap/m/MessageBox",
  "sap/ui/unified/FileUploader"
], function (ControllerExtension, Icon, Dialog, Button, Text, Title, VBox, MessageStrip, MessageBox, FileUploader) {
  "use strict";

  const ACTION = "/Upload/com.sap.gateway.srvd.zfi_rec_pay_grp.v0001.uploadExcel(...)";
  const MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

  function readBase64Url(oFile) {
    return new Promise(function (resolve, reject) {
      const oReader = new FileReader();
      oReader.onload = function () {
        resolve(oReader.result.split(",")[1].replace(/\+/g, "-").replace(/\//g, "_"));
      };
      oReader.onerror = function () {
        reject(new Error("The file could not be read"));
      };
      oReader.readAsDataURL(oFile);
    });
  }

  return ControllerExtension.extend("zfirecpay.ext.controller.GroupingList", {

    override: {
      routing: {
        // no load on first open; reload only when you come back to this page
        onAfterBinding: function () {
          if (this._bOpened) {
            this.base.getExtensionAPI().refresh();
          }
          this._bOpened = true;
        }
      }
    },

    openUpload: function () {
      const oView = this.base.getView();
      const oExtensionAPI = this.base.getExtensionAPI();
      let oFile;
      let oDialog;

      const oUploadButton = new Button({
        text: "Upload and Preview",
        icon: "sap-icon://upload",
        type: "Emphasized",
        enabled: false,
        press: async function () {
          oDialog.setBusy(true);
          try {
            const oOperation = oView.getModel().bindContext(ACTION);
            oOperation.setParameter("Dummy", false);
            oOperation.setParameter("_File", {
              Attachment: await readBase64Url(oFile),
              MimeType: MIME,
              FileName: oFile.name
            });
            await oOperation.invoke();

            const oResult = oOperation.getBoundContext().getObject();
            oDialog.close();
            oExtensionAPI.getRouting().navigateToRoute("UploadObjectPage", {
              key: "UploadUuid=" + oResult.UploadUuid + ",IsActiveEntity=false"
            });
          } catch (oError) {
            oDialog.setBusy(false);
            MessageBox.error(oError.message);
          }
        }
      });

      const oUploader = new FileUploader({
        width: "100%",
        fileType: ["xlsx"],
        placeholder: "No file selected",
        buttonText: "Browse",
        change: function (oEvent) {
          const aFiles = oEvent.getParameter("files");
          oFile = aFiles && aFiles[0];
          oUploadButton.setEnabled(!!oFile);
        },
        typeMissmatch: function () {
          oFile = undefined;
          oUploadButton.setEnabled(false);
          MessageBox.error("Only .xlsx files are allowed");
        }
      });

      const oContent = new VBox({
        alignItems: "Center",
        items: [
          new Icon({ src: "sap-icon://excel-attachment", size: "3rem", color: "#107e3e" })
            .addStyleClass("sapUiSmallMarginBottom"),
          new Title({ text: "Select your Excel file" }),
          new Text({ text: "Only .xlsx files. The first sheet is read." })
            .addStyleClass("sapUiTinyMarginTop sapUiSmallMarginBottom"),
          oUploader,
          new MessageStrip({
            text: "Column order: Company Code, Customer, Name of Customer, Receivables & Payables Grouping",
            showIcon: true
          }).addStyleClass("sapUiSmallMarginTop")
        ]
      });

      oDialog = new Dialog({
        title: "Upload Grouping Data",
        contentWidth: "32rem",
        draggable: true,
        content: [oContent],
        beginButton: oUploadButton,
        endButton: new Button({
          text: "Cancel",
          press: function () {
            oDialog.close();
          }
        }),
        afterClose: function () {
          oDialog.destroy();
        }
      });

      oDialog.addStyleClass("sapUiContentPadding");
      oView.addDependent(oDialog);
      oDialog.open();
    }

  });
});