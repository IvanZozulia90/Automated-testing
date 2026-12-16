export function manualPin (drive) {
    return {
        async expectOpened (){
            await elements.backButton (drive);
            await elements.waitText (drive, "Введіть PIN");
            await elements.waitText (drive, "Введіть пін-код для подальшої авторизації");
            await elements.editText (drive);
        },

        async enterPin(pin) {
            const file = await elements.editText (drive);
            await file.setValue(pin);
        }
    }
}