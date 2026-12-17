import * as credentials from "../../data/credentials.js";
import * as elements from "../../helpers/elements.js";

export function manualBarcode (driver){
    return {
        async expectOpened(){
            await elements.waitText (driver, "Сканер");
            await elements.waitText (driver, "Введіть штрихкод бейджу");
            await elements.waitText (driver, "Переконайтесь, що дані введені вірно");
            await elements.editText (driver);
            await elements.backButton (driver);
        },

        async enterBarcode (badge){
            const file = await elements.editText (driver);
            await file.click();
            await file.setValue(badge);
        },

        async barcodeInvalid (invalidBarcode) {
            const file = await elements.editText (driver);
            await file.click();
            await file.setValue(invalidBarcode);
        },

        async enterBack(){
            await (await elements.backButton(driver)).click();
        },

        async confirmBarcode (){
            await (await elements.waitText(driver, "Ввести")).click();
        },

        async errorBarcode () {
            await elements.backButton (driver);
            await elements.waitTextContains(driver, "Користувача не знайдено");
            await elements.waitTextContains(driver, "Перевірте штрихкод та спробуйте знову");
            await elements.waitText (driver, "Сканер");
            await elements.waitText (driver, "Введіть штрихкод бейджу");
            await elements.waitText (driver, "Переконайтесь, що дані введені вірно");
            await elements.editText (driver, "0000000111011");
            await elements.waitText (driver, "Невірний штрихкод. Перевірте та спробуйте знову");

        },

        async screenWithBarcode (){
            await elements.waitText (driver, "Сканер");
            await elements.waitText (driver, "Введіть штрихкод бейджу");
            await elements.waitText (driver, "Переконайтесь, що дані введені вірно");
            await elements.editText (driver, "0000000111010");
            await elements.backButton (driver);
        }
    }
}

