SHOP BILLING  |  ಅಂಗಡಿ ಬಿಲ್ಲಿಂಗ್

PHONE AND LAPTOP
Open https://dads-groceries-prashu-pos.cosmicblimp1024.chatgpt.site
Sign in with the same ChatGPT account on both devices for shared stock,
sales and khata. Customers can scan the receipt QR on the hosted version.
The code expires 15 minutes after billing. Show it only to the customer.

WINDOWS LAPTOP COPY
1. Extract the entire ZIP to a writable folder.
2. Install Node.js 24 from https://nodejs.org/ if needed.
3. Double-click Start-Windows.bat. Keep its window open.
4. If the browser does not open, visit http://127.0.0.1:5178
5. Press Ctrl+C in the terminal when you finish.

VS CODE, MAC OR LINUX
Open the extracted SupermarketBilling folder. Open Terminal and run

    node start.mjs

Open http://127.0.0.1:5178 in your browser. No npm install is required
for this prebuilt laptop copy. It runs on this computer only, with a
separate database in data/shop.sqlite. Use a trusted computer, since
anyone using this local copy can access the shop. Close the app before
backing up the data folder. Keep backups private. Moving or deleting the
data folder will cause the next launch to start with an empty ledger.

ಮೊಬೈಲ್ ಮತ್ತು ಲ್ಯಾಪ್‌ಟಾಪ್‌ನಲ್ಲಿ ಒಂದೇ ಖಾತೆಯ ಮಾಹಿತಿ ನೋಡಲು ಮೇಲಿನ ವೆಬ್‌ಸೈಟ್ ಬಳಸಿ.
ಲ್ಯಾಪ್‌ಟಾಪ್‌ನ ಸ್ಥಳೀಯ ಪ್ರತಿಯ ಮಾಹಿತಿ ಪ್ರತ್ಯೇಕವಾಗಿ ಉಳಿಯುತ್ತದೆ.
ಮಾರಾಟದ ಮೊದಲು ಬೆಲೆ ಮತ್ತು ದಾಸ್ತಾನು ಪರಿಶೀಲಿಸಿ.

UPGRADING AN EARLIER LAPTOP COPY
Stop the old app with Ctrl+C. Back up the whole old data folder. Extract
this ZIP into a fresh folder. BEFORE starting the new app, copy the old
data folder next to the new start.mjs. Never overwrite another shop's
database. Launch the new app and verify the last bill and khata balances.
The hosted website upgrades automatically when you use the same login.

ಹಳೆಯ ಲ್ಯಾಪ್‌ಟಾಪ್ ಆವೃತ್ತಿಯನ್ನು ನಿಲ್ಲಿಸಿ. ಹಳೆಯ data ಫೋಲ್ಡರ್‌ನ ಬ್ಯಾಕಪ್ ಮಾಡಿ.
ಹೊಸ ಆವೃತ್ತಿ ತೆರೆಯುವ ಮೊದಲು data ಫೋಲ್ಡರ್ ಅನ್ನು ಹೊಸ start.mjs ಪಕ್ಕದಲ್ಲಿ
ಇರಿಸಿ. ನಂತರ ಕೊನೆಯ ಬಿಲ್ ಮತ್ತು ಖಾತೆ ಬಾಕಿಯನ್ನು ಪರಿಶೀಲಿಸಿ.

SUPERMARKET CHECKOUT
A fresh catalogue has 200 entries. The 83 new entries require your
prices and quantities. Select Billing > Pan Masala > Prices & stock
to enter several rates at once. Set the selling price per listed unit.
A pouch and a pack are separate items with independent quantities.
Use Inventory to edit barcodes, MRP, units and prices or add variants.
Use Catalogue.csv as a reference only. Editing the CSV does not update
the shop. Check all example prices, units and stock before selling.

F2 focuses search. Scan a saved barcode with a keyboard-style scanner
configured to press Enter, or type the SKU and press Enter. A compatible
browser with camera permission can also scan. Tap a product listed in g or
kg to see 250 g, 500 g, 750 g and 1 kg with prices. Tap a weight and
then Add to bill. You can also enter whole grams or select the original
pack. A barcode or exact SKU adds the original unit. Tap its weight in
the bill to change it. The + and - buttons repeat or remove a portion.
Prices scale from the listed pack price. When you choose exactly half
of that pack, any saved half-pack price takes priority. Check pack sizes
before selling sealed products. Inventory entry uses original pack units.
For instance, 10 bags of 5 kg are entered as 10 and shown as 50 kg.

Hold a bill with F8, then open Held to resume it
when the counter is empty. A held bill does not reserve stock. F9 opens
checkout. Enter cash received to see change. Print / PDF uses a narrow
receipt layout for 80 mm paper. Disable browser headers and footers.

ಪಾನ್ ಮಸಾಲಾ ವಿಭಾಗದಲ್ಲಿ ಬೆಲೆ ಮತ್ತು ದಾಸ್ತಾನು ಒತ್ತಿ. ಪೌಚ್ ಮತ್ತು ಪ್ಯಾಕ್‌ಗೆ ಪ್ರತ್ಯೇಕ
ಬೆಲೆ ಮತ್ತು ದಾಸ್ತಾನು ನಮೂದಿಸಿ. ಗ್ರಾಂ ಅಥವಾ ಕೆಜಿಯಲ್ಲಿ ಮಾರುವ ವಸ್ತುವನ್ನು ಒತ್ತಿ.
250 ಗ್ರಾಂ, 500 ಗ್ರಾಂ, 750 ಗ್ರಾಂ ಅಥವಾ 1 ಕೆಜಿ ಆಯ್ಕೆ ಮಾಡಿ. ನಂತರ ಬಿಲ್‌ಗೆ ಸೇರಿಸಿ
ಒತ್ತಿ. ಬೇರೆ ತೂಕ ಬೇಕಾದರೆ ಗ್ರಾಂಗಳಲ್ಲಿ ನಮೂದಿಸಿ. + ಒತ್ತಿದರೆ ಅದೇ ತೂಕ ಮತ್ತೆ ಸೇರುತ್ತದೆ.
ನಗದು ಮೊತ್ತ ನಮೂದಿಸಿದರೆ ಹಿಂತಿರುಗಿಸಬೇಕಾದ ಚಿಲ್ಲರೆ ಕಾಣಿಸುತ್ತದೆ.

FIRST SALE
Set the shop name, address, mobile and UPI ID in Settings. Check the
prices and quantities in Inventory, especially the 60 sample products.
Select English or ಕನ್ನಡ. Tap products to add them. Tap the quantity
in the bill to change it. Choose a customer for credit or messaging.
For Khata, enter the amount collected now. The remainder is added to the
customer's account. Use Khata Book to record payments and private notes.
Verify UPI receipts in your banking app before confirming payment.

MESSAGES
WhatsApp opens a draft. Press Send to deliver it. Internet access and
a messaging app are required for sending. The local copy keeps automatic
SMS and the customer receipt QR disabled. The UPI payment QR still works.
On the hosted app, automatic SMS requires an MSG91 account, an auth key,
your shop ID and approved templates. See Settings > Automatic SMS.
No credentials or live customer records are included.

SOURCE
The source folder contains the published application source, catalogue,
assets, SQL migrations and lockfile. The hosting project ID is omitted.
The local folder contains a prebuilt laptop version and SQLite adapter.
To run the tests from this folder use

    node --test source/lib/shop.test.mjs

For source development, install dependencies and rebuild the laptop
bundle after changing the UI or billing logic.

    cd source
    npm ci
    cd ..
    node local/build.mjs

For the server-backed development workflow see source/FRAMEWORK.md.
