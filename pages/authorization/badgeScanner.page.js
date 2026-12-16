import * as elements from "../../helpers/elements.js"

export function badgeScanner(driver) {
    return {
        async enterManually (){
            await (await elements.waitText(driver, "Ввести вручну")).click();
        },
        
        async expectOpened() {
            await elements.waitText (driver, "Авторизація"),
            await elements.waitText (driver, "Відскануйте штрихкод бейджа"),
            await elements.waitIcon (driver, "Авторизація"),
            await elements.waitText (driver, "Для авторизації на пристрої проскануйте бейдж співробітника або введіть штрихкод")

        },

        async light () {
            await (await elements.lightButton(driver)).click();
        }
    };
}