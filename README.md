# OKA: your local market, on your phone

OKA is a web and Android marketplace that connects buyers with sellers in Nigeria's open-air markets, and with the riders who deliver their orders.

**[Open OKA on the web](https://oka.zionspeaks.co)** · **[Get it on Google Play](https://play.google.com/store/apps/details?id=ng.oka.app)**

I'm [Chiemerie Williams](https://www.zionspeaks.co/Portfolio/), co-founder and full-stack developer at ZionSpeaks Enterprises, the company behind OKA.

> OKA is a commercial product, so its full source code is private. This repository explains how it works and includes selected code from the project, with tests you can run.

## Screens

| Welcome | Market | Shop |
|---|---|---|
| <img src="screenshots/welcome.jpg" width="240" alt="OKA welcome screen with the words Your market, delivered"> | <img src="screenshots/market.jpg" width="240" alt="Market home with search, categories and meals"> | <img src="screenshots/shop-goods.jpg" width="240" alt="A shop's goods with prices per derica, piece and heap"> |

| Cook a meal | Product | Basket |
|---|---|---|
| <img src="screenshots/cook-a-meal.jpg" width="240" alt="Egusi soup page that lists the ingredients for the chosen number of people"> | <img src="screenshots/product.jpg" width="240" alt="Fresh tatashe with half, one and one and a half paint sizes"> | <img src="screenshots/basket.jpg" width="240" alt="Basket with items from two sellers and one payment button"> |

The screens show sample shops and orders.

## What it does

**Buyers** browse nearby shops, buy in the measures the market really uses, or pick a dish and get its ingredients listed. One payment can cover several sellers.

**Sellers** set up a shop, add goods with photos, manage orders against a ready-by clock, and share their shop with a QR code.

**Riders** use a private web link, with no app to install. They choose when to share their location, and the buyer follows the delivery on a map.

**Administrators** review shops and products, handle problems, and manage orders and deliveries.

Buyers and sellers can also chat inside an order with text, photos and voice notes.

## Built with

| Area | Technology |
|---|---|
| Android and web app | TypeScript, React Native, Expo, TanStack Query |
| API | Node.js, Express, Zod |
| Database | MongoDB with Mongoose |
| Payments | Paystack |
| Media | Cloudflare R2, Sharp |
| Maps | Esri imagery with MapLibre |
| Hosting | Linux VPS, Nginx, PM2 |

## Problems worth solving

- **Markets don't sell only by the kilo.** People buy by the derica, mudu, congo and paint bucket. A seller prices one measure, and OKA works out the other sizes. [See the code](samples/market-measures.ts)
- **GPS points cut across buildings.** OKA snaps the rider to the road and moves the marker around corners. [See the code](samples/route-geometry.ts)
- **People type phone numbers in many ways.** Every version becomes one stored form. [See the code](samples/phone.ts)
- **Two things can happen to an order at once.** A status only changes if the order is still in the expected state, so a late "Accept" can't revive an expired order.

[Read how the system fits together](docs/ARCHITECTURE.md)

## Run the samples

You need Node.js 22.6 or newer. There is nothing to install.

```
npm test
```

## Rights

© 2026 ZionSpeaks Enterprises Limited. All rights reserved. You're welcome to read and run this code to evaluate my work. Please ask before reusing it.
