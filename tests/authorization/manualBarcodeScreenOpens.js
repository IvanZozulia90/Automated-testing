import { openApp } from "../../app/session.js";
import { badgeScanner } from "../../pages/authorization/badgeScanner.page.js";
import { manualBarcode } from "../../pages/authorization/manualAuth.page.js";
import { step } from "../../helpers/steps.js";
import { cameraIsOpen } from "../../helpers/camera.js";
import * as credentials from "../../data/credentials.js"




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
      return driver;
    }
  }


};

