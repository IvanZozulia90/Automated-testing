import * as credentials from "../../data/credentials.js";
import * as elements from "../../helpers/elements.js";


export function manualPin (driver) {
    return {
        async expectOpened (){
            await elements.backButton (driver);
            await elements.waitText (driver, "Введіть PIN");
            await elements.waitText (driver, "Введіть пін-код для подальшої авторизації");
            await elements.editText (driver);
        },

        async enterPin(pin) {
            const file = await elements.editText (driver);
            await file.setValue(pin);
        },

        async enterWrongPin(wrongPin) {
            const file = await elements.editText(driver);
            await file.setValue(wrongPin);
        },

        async enterBack() {
            await driver.hideKeyboard();
            await (await elements.backButton(driver)).click();
        },

        async screenBadPin () {
            await elements.backButton (driver);
            await elements.waitText (driver, "Введіть PIN");
            await elements.waitText (driver, "Введіть пін-код для подальшої авторизації");
            await elements.waitText(driver, "*");
            await elements.waitTextContains(driver, "Невірний PIN-код");
        }

    }
}