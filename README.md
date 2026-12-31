# Dad’s Groceries · ಅಂಗಡಿ ಬಿಲ್ಲಿಂಗ್

[Open the live shop · ಅಂಗಡಿ ತೆರೆಯಿರಿ](https://dads-groceries-prashu-pos.cosmicblimp1024.chatgpt.site)  ·  [Get the source ZIP](https://github.com/Prashanth16222005/shop/archive/refs/heads/main.zip)  ·  [Read the bilingual guide](SupermarketBilling/README.txt)

Use the live link on phone and laptop. Sign in with the same ChatGPT account to share bills, stock and khata. This repository contains the code and starter catalogue. The live app stores shop records separately. Changes to this repository do not automatically deploy to the live shop.

ಮೊಬೈಲ್ ಮತ್ತು ಲ್ಯಾಪ್‌ಟಾಪ್‌ನಲ್ಲಿ ಒಂದೇ ಖಾತೆಯಿಂದ ಸೈನ್ ಇನ್ ಮಾಡಿ. ಬಿಲ್ಲಿಂಗ್, ದಾಸ್ತಾನು ಮತ್ತು ಖಾತೆ ಪುಸ್ತಕವನ್ನು ಎರಡೂ ಸಾಧನಗಳಲ್ಲಿ ಬಳಸಬಹುದು.

## At the counter

- Choose English or ಕನ್ನಡ. Set your store details, prices, actual stock and barcodes before the first sale. [View the starter catalogue](SupermarketBilling/Catalogue.csv).
- Tap a product sold by weight. Choose **250 g, 500 g, 750 g or 1 kg**, or enter grams. Each price uses the saved pack rate, including a special half-pack price when set.
- Use **F2** for search, **F8** to hold or resume a bill, and **F9** to review payment. Confirm UPI payments in your bank app.
- Print a receipt or open a WhatsApp draft and tap Send. Automatic SMS on the hosted app requires an approved provider setup.
- Record credit, repayments and private notes in Khata Book.

## Run the laptop edition

Install Node.js 24. Extract the ZIP and open the SupermarketBilling folder. On Windows, double-click **Start-Windows.bat**. Or run these commands from the repository root.

```sh
cd SupermarketBilling
node start.mjs
```

Visit [the local counter](http://127.0.0.1:5178). This local edition uses a separate SQLite database on this computer and does not require a login. Keep it on a trusted laptop. Stop the server before backing up or moving the data folder. Never commit real shop data, receipts, phone numbers or credentials.

## Project files

- [Billing interface and server routes](SupermarketBilling/source/app) and [billing logic and tests](SupermarketBilling/source/lib)
- [Local SQLite adapter and prebuilt application](SupermarketBilling/local)
- [Framework guide](SupermarketBilling/source/FRAMEWORK.md) for the hosted edition. Production requires trusted sign-in, a database binding and server-side configuration.
- The [GitHub Pages guide](https://prashanth16222005.github.io/shop/) links to the live counter. If the earlier version saved an inventory in this browser, open the guide on the original device and use **Save a copy** to export it as JSON. This is a backup and does not transfer into the hosted database. The previous page is preserved in [Git history](https://github.com/Prashanth16222005/shop/blob/ed5f8a1af9a18c3808a70515923e12ff8c2f7856/index.html).

Run the tests from the repository root with `node --test SupermarketBilling/source/lib/shop.test.mjs`.
