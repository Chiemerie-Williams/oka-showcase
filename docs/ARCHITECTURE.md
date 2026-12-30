# How OKA fits together

```mermaid
flowchart LR
  App[Android and web app] --> API[Node.js and Express API]
  Rider[Rider web link] --> API
  API --> DB[(MongoDB)]
  API --> Media[Cloudflare R2]
  API <--> Pay[Paystack]
```

## One codebase for Android and web

The app is written once in React Native and Expo, then built for both. Rules such as measures, order states and distances live in a shared TypeScript folder used by the app and the API, so both follow the same logic.

## An order from start to finish

1. The buyer fills one basket, which can hold goods from several sellers.
2. The API creates one order per seller and starts one payment.
3. The API confirms the payment with Paystack before sellers see the orders. It never relies on the app saying "paid".
4. Each seller accepts and packs against a ready-by time.
5. A rider collects the goods and delivers them. Codes confirm both handovers.
6. The seller is paid after delivery, once the buyer has had time to report a problem.

## Design choices

| Choice | Reason |
|---|---|
| Card details are entered on Paystack's page | OKA never sees or stores them |
| Order updates are conditional | Two actions at the same moment can't overwrite each other |
| Riders use a link, not an app | A rider can start straight away on any phone |
| Location sharing is opt-in and cleared after delivery | Riders are only followed while on a job |
| Chat media is private and opened with short-lived links | Photos and voice notes stay between the people in the chat |
| Uploaded chat photos are re-encoded | This removes hidden location data |
