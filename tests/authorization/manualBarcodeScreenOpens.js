import { openApp } from "../../app/session.js";
import { badgeScanner } from "../../pages/authorization/badgeScanner.page.js";
import { manualBarcode } from "../../pages/authorization/manualAuth.page.js";
import { step } from "../../helpers/steps.js";
import { cameraIsOpen } from "../../helpers/camera.js";
import * as credentials from "../../data/credentials.js"
import { manualPin } from "../../pages/authorization/manualPin.page.js";




export const cases = {

  checkBarcodeScreen: {
    title: "Запуск додатку та перевірка екрану сканування баркоду",
    async run() {
      const driver = await step("Відкрити додаток", () => openApp());
      await step("Перевірити екран сканеру", () => badgeScanner(driver).expectOpened());
      await step("Ввімкнути підсвітку камери", () => badgeScanner(driver).light());
      await step("Вимкнення підсвітки", () => badgeScanner(driver).light());
      return driver;
    },
  },

  checkManualBarcodeScreen: {
    title: "Перевірка екрану ручного вводу баркоду",
    async run(driver) {
      await step("Натиснути кнопку Ввести в ручну", () => badgeScanner(driver).enterManually());
      await step("Перевірка екрану введення баркоду", () => manualBarcode(driver).expectOpened());
      return driver;
    },
  },

  backToBarcodeScreen: {
    title: "Повернення на екран сканеру з ручного вводу баркоду",
    async run(driver) {
      await step("Натиснути кнопку повернення", () => manualBarcode(driver).enterBack());
      await step("Перевірити екран сканеру", () => badgeScanner(driver).expectOpened());
      await step("Камера відкрита", () => {
        if (!cameraIsOpen()) throw new Error("Камера не відкрита");
      });
      return driver;
    }
  },

  enterIvalidBarcode: {
    title: "Введення невалідного баркоду користувача",
    async run(driver){
      await step("Перевірити екран сканеру", () => badgeScanner(driver).expectOpened());
      await step("Натиснути кнопку Ввести в ручну", () => badgeScanner(driver).enterManually());
      await step("Ввести невірний баркод", () => manualBarcode(driver).barcodeInvalid(credentials.invalidBarcode));
      await step("Натиснути кнопку Ввести", () => manualBarcode(driver).confirmBarcode());
      await step("Перевірка виведення помилки невалідного баркоду", () => manualBarcode(driver).errorBarcode());
      return true;
    }
  },

  enterValidBarcode: {
    title: "Введення валідного баркоду",
    async run(){
      const driver = await step("Відкрити додаток", () => openApp());
      await step("Перевірити екран сканеру", () => badgeScanner(driver).expectOpened());
      await step("Натиснути кнопку Ввести в ручну", () => badgeScanner(driver).enterManually());
      await step("Ввести валідний баркод", () => manualBarcode(driver).enterBarcode(credentials.badge));
      await step("Натиснути кнопку Ввести", () => manualBarcode(driver).confirmBarcode());
      await step("Перевірка екрану введення пін-коду", () => manualPin(driver).expectOpened());
      return driver;
    }
  },

  enterWrongPin: {
    title: "Введення невірного пінкоду",
    async run(driver) {
      await step("Ввести невірний пінкод", () => manualPin(driver).enterWrongPin(credentials.wrongPin));
      await step("Перевірка екрану невірного пінкоду", () => manualPin(driver).screenBadPin());
      return driver;
    }
  },

  backToManualBarcode: {
    title: "Повернення на екран введення баркоду",
    async run(driver) {
      await step("Повернення на попередній екран баркоду", () => manualPin(driver).enterBack());
      await step("Перевірка наявності введеного раніше баркоду", () => manualBarcode(driver).screenWithBarcode());
      await step("Натиснути кнопку Ввести", () => manualBarcode(driver).confirmBarcode());
      await step("Ввести вірний пін-код", () => manualPin(driver).enterPin(credentials.pin));
      return true;
    }
  }


};

