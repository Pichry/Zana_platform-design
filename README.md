# Motari Wawe

**Your local marketplace, motorcycle transport, personal shopping and delivery platform.**

Motari Wawe is a Rwanda-focused digital platform connecting customers, independent motorcycle riders, local merchants, market vendors, farmers and businesses through a unified mobile and web application.

The platform aims to simplify everyday transportation, shopping, errands and delivery while creating economic opportunities for independent service providers and local businesses.

**Target market:** Rwanda, initially Kigali  
**Platforms:** Android, iOS and Web  
**Currency:** Rwandan Franc (RWF)  
**Development status:** Active development and integration testing  
**Languages:** English and Kinyarwanda, with multilingual support planned

---

## 1. Project Overview

Motari Wawe brings multiple everyday services together within one digital ecosystem:

- Motorcycle ride-hailing.
- Local food and product marketplace.
- Personal shopping — Mpahira.
- Package and parcel delivery.
- Everyday errands and assistance.
- Fresh agricultural product sourcing.
- Local business deliveries.
- Tourist shopping and transportation assistance.
- Digital payments.
- Independent rider and seller management.

Instead of requiring customers to use separate applications for shopping, transportation and delivery, Motari Wawe aims to provide a unified experience.

## 2. Vision

To become a trusted digital platform connecting people, local businesses and independent service providers across Rwanda, making everyday services more accessible, affordable and convenient.

## 3. Mission

To improve access to transportation, local commerce and delivery services while empowering motorcycle riders, farmers, small businesses and independent merchants through technology.

## 4. Problems We Address

### Customers

- Difficulty finding available motorcycle riders.
- Limited access to convenient local shopping.
- Time spent travelling to markets.
- Difficulty comparing product prices.
- Unreliable delivery arrangements.
- Limited access to transparent service pricing.
- Language barriers for international visitors.
- Difficulty obtaining products from unfamiliar local markets.

### Motorcycle Riders

- Inconsistent customer demand.
- Time spent waiting for passengers.
- Limited opportunities beyond passenger transportation.
- Lack of digital tools for managing earnings.
- Difficulty connecting with businesses requiring deliveries.

### Sellers and Farmers

- Limited digital visibility.
- Difficulty reaching new customers.
- Dependence on physical market visits.
- Limited access to affordable e-commerce infrastructure.
- Difficulty managing online product listings.
- Limited delivery capabilities.
- Technical and language barriers.

### Tourists

- Difficulty communicating with local merchants.
- Limited knowledge of local markets.
- Difficulty accessing local transportation.
- Unfamiliarity with local prices.
- Difficulty purchasing fresh food and locally produced goods.
- Limited access to convenient local payment options.

## 5. Our Solution

Motari Wawe provides a multi-service platform where customers can discover products, request transportation, arrange deliveries and hire independent riders to complete everyday shopping and errands.

Local sellers gain digital storefronts, while riders gain access to multiple potential income-generating services.

The platform follows an independent service-provider model rather than owning motorcycles or employing an entire transportation fleet.

---

# 6. Platform Services

## 6.1 Find a Moto — Motorcycle Transportation

Customers will be able to request transportation from available independent motorcycle riders.

### Planned capabilities

- Set pickup location.
- Set destination.
- Discover nearby available riders.
- View estimated fares.
- Request a motorcycle ride.
- Receive rider acceptance.
- View rider information.
- Contact the assigned rider.
- Track rider arrival.
- Start and complete trips.
- Receive trip receipts.
- Rate completed trips.
- Report safety concerns.
- Cancel rides according to platform policies.
- View ride history.
- Pay using supported payment methods.

### Intended ride lifecycle

Requested → Searching → Rider assigned → Rider arriving → In progress → Completed

Alternative states include cancelled, no rider available and disputed.

**Current status:** Demonstration interface exists. Genuine production dispatch, rider assignment and trip-management backend are not yet implemented.

## 6.2 Mpahira — Shop for Me

Mpahira is a personal shopping service allowing customers to request an independent rider to purchase products on their behalf.

Customers do not need to visit a physical market themselves.

### Intended customer workflow

1. Create a shopping request.
2. Enter requested products.
3. Specify quantities.
4. Add shopping instructions.
5. Select a preferred market or allow the rider to choose.
6. Provide a spending limit.
7. Review estimated product and service costs.
8. Confirm the request.
9. Complete the required payment or payment authorization.
10. Receive an assigned rider.
11. Receive shopping progress updates.
12. Approve substitutions or additional costs when necessary.
13. Receive purchase receipts.
14. Receive the purchased products.
15. Confirm delivery.
16. Receive any applicable balance adjustment or refund.

### Shopping request information

- Product name.
- Product category.
- Quantity.
- Preferred quality.
- Preferred brand.
- Estimated price.
- Maximum approved spending.
- Preferred shop or market.
- Product photographs where applicable.
- Delivery address.
- Additional instructions.

### Planned shopping safeguards

- Spending limits.
- Customer approval for additional expenses.
- Receipt uploads.
- Product substitution approval.
- Transparent service fees.
- Actual purchase-cost reconciliation.
- Refund of unused balances where applicable.
- Protection for riders who have already incurred authorized expenses.
- Dispute resolution for incorrect or damaged products.

### Purchasing models

The preferred model is centrally managed customer payments with controlled purchasing budgets.

An alternative rider-funded purchase and reimbursement model may be evaluated, subject to financial safeguards and approval.

**Current status:** Personal shopping demonstration exists. Production shopping requests, purchasing budgets, receipt reconciliation and rider assignment remain planned.

## 6.3 Customer Shopping Lists

Customers will be able to create and manage reusable shopping lists.

### Planned features

- Create a new shopping list.
- Add multiple items.
- Specify quantities.
- Edit and remove items.
- Save shopping lists.
- Rename lists.
- Reuse previous shopping lists.
- Organize household purchases.
- Mark purchased items.
- Convert available marketplace products into cart items.
- Convert a shopping list into an Mpahira request.
- Synchronize lists across authenticated devices.
- Maintain private account-specific lists.

**Current status:** Demonstration only. Genuine saved shopping-list functionality remains to be implemented.

## 6.4 Local Marketplace

The marketplace connects customers with local sellers, market vendors, farmers and businesses.

Customers can discover available products, compare listings and purchase goods through the platform.

### Existing food categories

The marketplace currently contains ten photo-based food categories.

Examples include:

- Fruits.
- Vegetables.
- Grains and cereals.
- Dairy products.
- Fish and seafood.
- Tubers and roots.

The exact category names and identifiers are maintained in the application's source code.

### Marketplace expansion opportunities

- Household products.
- Clothing.
- Electronics.
- Used products.
- Local crafts.
- Beauty products.
- Agricultural products.
- Other eligible local goods.

Expansion categories are subject to business approval and implementation.

### Marketplace features

- Product browsing.
- Product search.
- Category navigation.
- Product photography.
- Product details.
- Product descriptions.
- RWF pricing.
- Selling units.
- Available quantities.
- Product availability.
- Seller district information.
- Newest sorting.
- Popular sorting.
- Shopping cart.
- Checkout.
- Order creation.
- Payment processing architecture.
- Inventory reservations.
- Order history.

### Marketplace home experience

The customer marketplace follows a shopping-first design.

- Search appears near the top.
- Categories appear immediately below search.
- Promotional banners do not dominate the screen.
- Products appear early in the browsing experience.
- Mobile category navigation uses complete groups of five categories.
- More and Previous controls provide alternatives to swiping.
- Wider screens display all ten categories.
- Product cards prioritize meaningful shopping information.
- Existing four-tab navigation is preserved.

### Marketplace data states

The application distinguishes:

- Firebase configuration unavailable.
- Initial loading.
- Server-confirmed empty marketplace.
- Network connection failure.
- Retry availability.
- Populated marketplace.
- Search with no matching products.

The production marketplace must not display fabricated listings, prices, ratings or seller information.

**Current status:** Genuine Firebase-backed marketplace functionality exists. Product discovery and populated layouts have been tested using isolated Firebase emulator data.

## 6.5 Package and Parcel Delivery

Customers and businesses will be able to request transportation of packages using independent riders.

### Planned capabilities

- Enter pickup location.
- Enter delivery destination.
- Enter sender information.
- Enter recipient information.
- Describe the package.
- Upload package photographs.
- Specify package size.
- Provide delivery instructions.
- Review estimated delivery charges.
- Request an available rider.
- Track delivery progress.
- Confirm pickup.
- Confirm delivery.
- Receive delivery receipts.
- Report damaged or missing packages.

### Intended delivery lifecycle

Requested → Rider assigned → Arriving at pickup → Package collected → In transit → Delivered → Confirmed

**Current status:** Demonstration interface exists. Production package assignment, tracking and delivery confirmation remain planned.

## 6.6 Everyday Errands — Do It for Me

Motari Wawe aims to allow customers to request eligible everyday tasks from independent riders.

Potential services include:

- Collecting documents.
- Picking up purchases.
- Delivering small items.
- Visiting local shops.
- Collecting groceries.
- Completing approved shopping errands.
- Supporting small business logistics.

Requests will be subject to service eligibility, safety policies, legal restrictions and rider acceptance.

**Current status:** Planned service expansion.

## 6.7 Tourism Assistance

Motari Wawe aims to make local shopping and transportation easier for international visitors.

### Planned tourism features

- Multilingual interface.
- Kinyarwanda-to-English translation.
- English-to-Kinyarwanda translation.
- AI-assisted communication.
- Local market discovery.
- Fresh food purchasing.
- Personal shopping assistance.
- Local transportation requests.
- Transparent RWF pricing.
- International card payments.
- Hotel and accommodation deliveries.
- Local product discovery.
- Tourism business partnerships.

**Current status:** Business concept and planned functionality. AI translation and dedicated tourist workflows are not yet production features.

## 6.8 Business Delivery Services

Motari Wawe intends to support businesses requiring flexible last-mile logistics.

Potential business customers include:

- Restaurants.
- Hotels.
- Guesthouses.
- Retail shops.
- Local supermarkets.
- Farmers.
- Market vendors.
- Online stores.
- Small and medium enterprises.

### Planned business features

- Business accounts.
- Recurring delivery requests.
- Multiple deliveries.
- Delivery history.
- Business invoices.
- Delivery reports.
- Dedicated support.
- Contract-based pricing.
- Marketplace storefronts.

---

# 7. User Roles

Motari Wawe contains four principal user roles.

## 7.1 Customer

Customers use the platform to purchase products and request services.

### Account management

- Registration.
- Login.
- Logout.
- Password recovery.
- Profile management.
- Account-specific data.
- Saved delivery information, where supported.
- Account security.

### Shopping

- Browse marketplace products.
- Search products.
- Browse categories.
- View product details.
- View prices in RWF.
- Add products to cart.
- Update cart quantities.
- Remove cart items.
- Complete checkout.
- View order history.
- Receive payment confirmation.

### Planned customer services

- Saved shopping lists.
- Mpahira requests.
- Motorcycle rides.
- Package delivery.
- Rider tracking.
- In-app communication.
- Ratings and reviews.
- Notifications.
- Refund requests.
- Dispute submission.
- Favorite products.
- Favorite sellers.
- Price comparison.
- Repeat orders.
- Multilingual assistance.

## 7.2 Seller

Sellers use the marketplace to publish and manage their products.

### Seller account capabilities

- Seller registration.
- Authentication.
- Profile management.
- Business information.
- Seller location information.
- Seller-specific product ownership.

### Product publishing

The Post Food interface supports the existing food-listing workflow.

- Upload product photographs.
- Enter product names.
- Enter descriptions.
- Select product categories.
- Set prices in RWF.
- Specify selling units.
- Specify available quantities.
- Publish products.
- Edit existing listings.
- Update prices.
- Update quantities.
- Manage product availability.
- Manage existing products.

Product image upload and publishing have been verified against a local Firebase emulator.

### Seller dashboard

- Product publishing action.
- Product management.
- Existing listing information.
- Account setup.
- Mobile navigation.
- Responsive desktop sidebar.
- Light and dark themes.

### Planned seller operational features

- Orders requiring attention.
- Order preparation.
- Low-stock alerts.
- Out-of-stock product summaries.
- Sales reports.
- Revenue summaries.
- Settlement statements.
- Payout history.
- Seller verification.
- Customer reviews.
- Product performance analytics.
- Business growth insights.
- Downloadable reports.

### Seller accessibility and inclusion

The long-term seller experience is designed to support merchants with limited technical experience.

Planned improvements include:

- Kinyarwanda-first workflows.
- Picture-based product publishing.
- Simple instructions.
- Daily price and stock reminders.
- AI-assisted product identification.
- Automatic category suggestions.
- Voice-assisted product entry.
- Easy product availability updates.

**Current limitation:** The regular Android APK currently lacks Firebase configuration. The genuine publishing workflow has been verified locally but cannot publish from that unconfigured APK.

## 7.3 Rider — Motari

Motari Wawe follows an independent rider model.

Eligible motorcycle riders will be able to register and provide services through the platform without Motari Wawe owning their motorcycles.

### Planned rider registration

- Personal information.
- Phone number.
- Identity verification.
- Driving licence verification.
- Motorcycle information.
- Required insurance information.
- Service area.
- Emergency contact.
- Payment and settlement information.
- Acceptance of platform policies.

### Rider dashboard

The intended rider workspace prioritizes:

- Online or offline availability.
- Incoming requests.
- Active assignments.
- Pickup information.
- Destination information.
- Current task status.
- Next required action.
- Earnings.
- Service history.
- Support.

### Rider services

- Passenger transportation.
- Personal shopping.
- Food delivery.
- Package delivery.
- Business deliveries.
- Eligible errands.

### Planned rider operational capabilities

- Accept or decline requests.
- Receive nearby service opportunities.
- Navigate to pickup locations.
- Confirm pickup.
- Update trip progress.
- Upload shopping receipts.
- Request customer approval for substitutions.
- Complete deliveries.
- View completed assignments.
- View earnings.
- Request support.
- Receive settlement payments.
- Report safety incidents.

### Rider safety

- Clear pickup and destination information.
- Emergency assistance mechanisms.
- Verified rider identities.
- Secure customer communication.
- Appropriate location-sharing permissions.
- Interfaces designed to discourage unsafe interaction while riding.

**Current status:** A redesigned rider demonstration dashboard exists, including sample requests and a demonstration shopping-to-delivery lifecycle. Genuine production rider collections, authorization rules, dispatch functions, location tracking and settlement services are not yet implemented.

## 7.4 Administrator

Administrators will manage platform operations, security, service quality and financial oversight.

### Planned administration capabilities

#### User management

- View customer accounts.
- Manage seller accounts.
- Manage rider accounts.
- Review account status.
- Suspend accounts when justified.
- Review reported users.
- Manage permissions.
- Review account activity.

#### Verification management

- Review seller applications.
- Review rider applications.
- Verify submitted documents.
- Approve or reject applications.
- Request additional information.
- Maintain verification history.

#### Marketplace management

- Review product listings.
- Manage categories.
- Investigate prohibited products.
- Review seller activity.
- Monitor stock-related issues.
- Investigate customer complaints.

#### Transportation and delivery management

- Monitor active rides.
- Monitor active deliveries.
- Review personal shopping requests.
- Investigate failed assignments.
- Review cancelled services.
- Monitor service performance.

#### Financial management

- Monitor payments.
- Review transaction records.
- Review commissions.
- Manage authorized refunds.
- Monitor seller settlements.
- Monitor rider settlements.
- Reconcile provider transactions.
- Investigate failed or disputed payments.
- Generate financial reports.

#### Support and dispute management

- Review customer complaints.
- Review seller complaints.
- Review rider complaints.
- Investigate missing deliveries.
- Review incorrect purchases.
- Manage disputes.
- Record resolutions.

#### Reporting and analytics

- Total registered users.
- Active customers.
- Active sellers.
- Active riders.
- Order volumes.
- Completed deliveries.
- Completed rides.
- Marketplace transaction value.
- Platform revenue.
- Commission revenue.
- Refund rates.
- Cancellation rates.
- Popular products.
- Seller performance.
- Rider performance.
- Geographic service demand.

#### Security and governance

- Administrative role management.
- Audit logs.
- Privileged action tracking.
- Account suspension history.
- Security incident review.
- Platform configuration.
- Access-control monitoring.

**Current status:** An isolated administrative demonstration exists with sample operational records, search, sorting, a priority queue and genuine sample CSV export.

A narrow production refund-operations interface exists at `/ops/refunds`, protected by a custom claim.

The complete production administration backend remains a critical development requirement.

---

# 8. Payment System

Motari Wawe is designed around centrally managed digital payments.

## 8.1 Payment methods

The payment architecture includes support for:

- MTN Mobile Money Rwanda.
- Airtel Money Rwanda.
- Visa cards.
- Mastercard.

Flutterwave is the currently implemented payment-provider adapter.

Additional direct payment-provider integrations may be evaluated later.

Cash payments may be considered as a separate future business decision.

## 8.2 Payment architecture

Payment operations are handled through trusted Firebase Cloud Functions rather than relying on frontend calculations.

Existing payment and order functions include:

- `createOrder`
- `initiatePayment`
- `verifyPayment`
- `paymentWebhook`
- `expireStaleReservations`
- `requestCancellation`
- `rejectOrder`

The exact deployed function inventory must be verified against the repository.

## 8.3 Payment workflow

1. Customer selects products.
2. Customer proceeds to checkout.
3. Backend retrieves trusted product prices.
4. Backend validates available stock.
5. Inventory is reserved transactionally.
6. A pending order is created.
7. Payment is initiated.
8. Customer completes the provider payment flow.
9. Backend verifies the payment.
10. Amount and currency are checked.
11. Verified payment updates the order.
12. Reserved stock is committed.
13. The customer receives truthful confirmation.
14. Financial records support future reconciliation.

## 8.4 Payment safeguards

- Server-side price validation.
- Payment amount verification.
- Currency verification.
- Order ownership validation.
- Webhook authentication.
- Idempotent transaction processing.
- Duplicate webhook protection.
- Inventory reservation expiration.
- Failed-payment stock restoration.
- Late-payment handling.
- Test and live payment separation.
- Restricted privileged refund operations.

## 8.5 Payment environment protection

The Flutterwave implementation includes a sandbox credential guard.

Live payment initiation must not be enabled accidentally.

Production secrets must remain on trusted backend infrastructure and must never be embedded in the Android application, frontend bundle or public repository.

## 8.6 Payment verification status

Historical development reports include successful mocked payment and inventory integration tests.

A later marketplace refinement reported eight passing Flutterwave adapter tests.

The current comprehensive P0 backend verification is still pending execution.

Actual live Mobile Money and card payment transactions have not been established as verified production capabilities.

---

# 9. Inventory Management

The marketplace includes transaction-based inventory management.

## 9.1 Inventory fields

Existing inventory concepts include:

- `quantityAvailable`
- `quantityReserved`

These values distinguish stock available for purchase from stock temporarily reserved for pending orders.

## 9.2 Reservation lifecycle

Available stock → Reserved stock → Committed sale

If payment fails or the reservation expires:

Reserved stock → Released stock → Available stock

## 9.3 Reservation protection

- Server-side inventory validation.
- Transactional stock updates.
- Prevention of unauthorized quantity manipulation.
- Reservation expiration.
- Duplicate processing protection.
- Inventory movement records.
- Failed-payment restoration.
- Late-payment handling.

The existing architecture includes a reported 30-minute reservation expiration period.

## 9.4 Inventory audit

The `inventoryMovements` concept provides an audit trail for stock changes.

Future administrative tools should expose relevant inventory history without allowing unauthorized modifications.

---

# 10. Cart Management

The customer shopping cart supports product selection and quantity management.

### Existing features

- Add products.
- Remove products.
- Update quantities.
- Calculate displayed totals.
- Persist cart contents locally.
- Restore cart contents after reload.
- Maintain account-specific cart storage.

### Account isolation

Authenticated cart storage uses UID-specific keys:

`mw-cart:${uid}`

The application tracks the account associated with its in-memory cart and reloads the appropriate cart when authentication changes.

A separate development fallback exists when Firebase is completely unconfigured.

Synthetic cross-account isolation and persistence tests have passed.

Actual Firebase-authenticated account switching, multi-tab synchronization and legacy cart migration verification remain mandatory P0 testing requirements.

Local cart data is not authoritative for product prices or stock quantities.

---

# 11. Refunds, Cancellations and Disputes

## Existing foundations

- Order cancellation functions.
- Restricted refund operations.
- Payment verification.
- Inventory restoration.
- Administrative refund authorization.

## Planned customer-facing functionality

- Submit refund requests.
- Select refund reasons.
- Upload supporting evidence.
- View refund status.
- Receive refund updates.
- Submit disputes.
- Communicate with support.
- Review dispute resolutions.

## Personal shopping cancellation rules

Future cancellation policies must consider whether:

- A rider has accepted the request.
- A rider has started travelling.
- Products have already been purchased.
- The customer approved additional expenses.
- The products can be returned.
- The rider has incurred authorized costs.

Refund amounts must reflect applicable policies and actual verified expenses.

---

# 12. Financial Settlement

The platform requires a secure settlement system for sellers and riders.

## Planned seller settlement

- Record completed sales.
- Calculate seller entitlement.
- Calculate applicable commission.
- Track refunds and adjustments.
- Generate settlement statements.
- Process authorized payouts.
- Track payout status.
- Maintain payout history.

## Planned rider settlement

- Record completed assignments.
- Calculate service earnings.
- Calculate applicable commission.
- Reimburse authorized shopping expenses.
- Track adjustments.
- Process payouts.
- Generate earnings statements.

## Financial integrity requirements

- Transaction audit trails.
- Idempotent payouts.
- Reconciliation.
- Separation of customer funds and platform revenue where legally required.
- Restricted financial permissions.
- Verified payout destinations.
- Duplicate payout prevention.
- Transparent settlement calculations.

**Current status:** Genuine seller and rider payout systems remain unimplemented.

---

# 13. Business Model

Motari Wawe is intended to generate revenue by facilitating transactions and services between customers and independent providers.

## Potential revenue streams

### Transportation commission

A commission on completed motorcycle rides.

### Delivery commission

A commission on completed delivery services.

### Marketplace commission

A commission on eligible product sales.

### Personal shopping service fees

A service fee for arranging and managing Mpahira requests.

### Business logistics contracts

Recurring revenue from businesses requiring delivery services.

### Tourism partnerships

Partnerships with hotels, accommodation providers and tourism businesses.

### Future premium services

Potential premium seller tools, enhanced reporting and optional business services.

## Introductory commission strategy

An introductory 2% delivery commission for the first five months was previously proposed to encourage adoption.

This remains a business-policy proposal and must not be treated as a confirmed production pricing configuration.

Final commission rates must consider:

- Payment-provider charges.
- Rider earnings.
- Seller profitability.
- Customer affordability.
- Operational costs.
- Taxes.
- Refunds.
- Financial sustainability.

## Operating model

- Independent motorcycle riders.
- Independent local sellers.
- Centrally coordinated digital transactions.
- Platform-managed service standards.
- No requirement for Motari Wawe to own a motorcycle fleet.

---

# 14. Artificial Intelligence Roadmap

AI capabilities are intended to support accessibility and operational efficiency rather than replace essential business controls.

## Planned AI features

### Product recognition

Identify potential product types from uploaded photographs.

### Automatic category suggestions

Suggest appropriate product categories for seller approval.

### Product description assistance

Help sellers create understandable product descriptions.

### Multilingual translation

Support communication between Kinyarwanda-speaking users and international visitors.

### Voice-assisted interaction

Help users who find typing or complex forms difficult.

### Intelligent shopping assistance

Assist customers with organizing shopping requests.

### Price comparison

Help customers discover affordable products using genuine available listing data.

### Recommendations

Suggest relevant products based on permitted customer preferences and marketplace availability.

### Operational analytics

Identify marketplace demand patterns and potential operational issues.

AI-generated information must not override verified prices, stock quantities, financial records, identity verification or customer authorization.

**Current status:** Planned capabilities, not confirmed production implementations.

---

# 15. Technology Stack

## Frontend

| Technology | Purpose |
|---|---|
| React | User interface |
| TypeScript | Type-safe application development |
| Vite | Development server and production bundling |
| Custom CSS | Existing marketplace and prototype styling |
| Tailwind CSS v4 | Prepared styling infrastructure for future development |
| shadcn/ui | Prepared reusable component library |
| Lucide React | Interface icons |
| Recharts | Charts and future operational analytics |
| React Router | Application routing |

## Backend

| Technology | Purpose |
|---|---|
| Firebase Authentication | User authentication |
| Cloud Firestore | Application database |
| Firebase Cloud Functions | Trusted backend operations |
| Firebase Storage | Product image storage |
| Firebase Hosting | Web deployment infrastructure |
| Firebase Security Rules | Database and storage access control |
| Firebase Emulator Suite | Isolated local integration testing |
| Flutterwave | Payment-provider integration |

## Mobile development

| Technology | Purpose |
|---|---|
| Capacitor | Native mobile integration |
| Android Studio | Android development |
| Android SDK | Android builds and testing |
| Gradle | Android build system |
| Android Emulator | Device testing |
| iOS Capacitor infrastructure | Future iOS development |

## Development tools

- pnpm.
- Node.js.
- Java.
- Git.
- Firebase CLI.
- Chromium DevTools.
- Android Debug Bridge.
- VS Code.
- AI-assisted development tools.

## Additional installed frontend libraries

The repository includes or has previously reported libraries supporting:

- Form management.
- Schema validation.
- Server-state management.
- Client-state management.
- Date formatting.
- Data tables.
- Theme management.
- Notifications.
- Animations.
- File uploads.
- Image compression.
- CSV export.
- Excel export.
- PDF generation.
- QR code scanning.
- Barcode generation.
- Drag-and-drop interactions.
- Error boundaries.

Installed dependencies do not necessarily represent implemented production features.

The current package manifests and lockfiles are the authoritative dependency inventory.

---

# 16. System Architecture

Motari Wawe uses a React frontend connected to Firebase backend services.

## Architecture overview

Customer / Seller / Rider / Administrator

↓

Web Application / Android Application / Future iOS Application

↓

React + TypeScript + Capacitor

↓

Firebase Authentication

↓

Firestore + Firebase Storage + Cloud Functions

↓

Payment Provider and Future External Services

## Architectural principles

- Server-authoritative financial operations.
- Role-based access control.
- Transactional inventory management.
- Account-specific data isolation.
- Real-time data synchronization where supported.
- Reusable frontend components.
- Clear separation of demo and production functionality.
- Environment-specific configuration.
- Secure backend credential management.
- Gradual migration rather than unnecessary application rewrites.

---

# 17. Repository Structure

The following structure describes the known project organization. Exact directories should be verified against the current repository.

```text
motari-wawe/
├── src/
│   ├── App.tsx
│   ├── marketplace/
│   │   ├── cart.ts
│   │   ├── constants.ts
│   │   ├── productsApi.ts
│   │   ├── storageApi.ts
│   │   └── marketplace components and screens
│   ├── styles/
│   │   ├── customer.css
│   │   ├── marketplace.css
│   │   └── admin-rider.css
│   └── shared components and utilities
├── functions/
│   ├── src/
│   │   └── index.ts
│   └── package.json
├── android/
├── ios/
├── audit/
│   ├── design-improvements/
│   └── production-engineering/
├── public/
├── firebase.json
├── firestore.rules
├── storage.rules
├── package.json
├── pnpm-lock.yaml
├── .mise.toml
└── README.md
```

## Important source files

### `src/App.tsx`

Contains application-level routing, shared state and existing role experiences.

The file currently contains substantial legacy prototype functionality and is a candidate for gradual architectural consolidation.

### `src/marketplace/`

Contains the genuine marketplace implementation, including product data, cart management, image storage and marketplace screens.

### `MarketplaceHomeScreen.tsx`

Contains the shopping-first customer marketplace home experience.

### `CategoryGrid.tsx`

Contains responsive category navigation, complete category groups and paging controls.

### `ProductCard.tsx`

Contains product listing presentation.

### `productsApi.ts`

Contains marketplace product-reading functionality and feed-state handling.

### `cart.ts`

Contains account-specific cart persistence.

### `storageApi.ts`

Contains marketplace image storage operations and image-processing integration.

### `functions/src/index.ts`

Contains trusted backend operations, including payment and order-management foundations.

---

# 18. Database Architecture

Cloud Firestore provides the application's data-storage infrastructure.

## Existing and intended data domains

| Data domain | Status |
|---|---|
| User accounts and profiles | Existing foundation |
| Marketplace products | Implemented |
| Orders | Implemented foundation |
| Inventory movements | Implemented foundation |
| Payment records | Implemented foundation |
| Refund operations | Partial implementation |
| Rider profiles | Planned |
| Rider availability | Planned |
| Ride requests | Planned |
| Delivery requests | Planned |
| Personal shopping requests | Planned |
| Shopping lists | Planned |
| Location updates | Planned |
| Seller verification | Planned |
| Rider verification | Planned |
| Seller settlements | Planned |
| Rider settlements | Planned |
| Notifications | Planned or incomplete |
| Disputes | Planned |
| Administrative audit logs | Planned or incomplete |

The exact Firestore collection names, document schemas, indexes and access permissions must be generated from the current source code and security rules.

Planned data domains must not be mistaken for existing Firestore collections.

---

# 19. Authentication and Authorization

Firebase Authentication provides the authentication foundation.

## Access-control principles

- Customers access their own private account information.
- Sellers manage their own authorized listings.
- Riders access only authorized assignments and account information.
- Administrators receive explicitly granted permissions.
- Privileged refund operations require appropriate authorization.
- Demonstration role switching must not grant production privileges.
- Frontend visibility controls are not a substitute for backend authorization.
- Security rules and trusted Cloud Functions enforce sensitive operations.

## Planned security improvements

- Comprehensive production role management.
- Administrative permission separation.
- Rider and seller verification.
- Privileged action audit logging.
- Session security.
- Account suspension enforcement.
- Stronger administrative authentication.
- Security incident monitoring.

---

# 20. Security and Privacy

Motari Wawe is designed to protect user information, financial transactions and platform integrity.

## Security requirements

- Secure authentication.
- Role-based access control.
- Firestore Security Rules.
- Storage Security Rules.
- Server-side input validation.
- Server-side price validation.
- Inventory transaction integrity.
- Payment webhook verification.
- Duplicate transaction protection.
- Secure environment variables.
- Restricted financial operations.
- User-specific data ownership.
- Secure image uploads.
- Audit logging.
- Rate limiting.
- Abuse prevention.
- Error monitoring.

## Privacy requirements

- Collect only necessary personal information.
- Obtain appropriate consent for location tracking.
- Restrict access to sensitive documents.
- Protect identity-verification information.
- Avoid unnecessary exposure of customer addresses.
- Protect payment information.
- Provide appropriate account and data-management controls.
- Establish retention and deletion policies.
- Review compliance with applicable Rwandan data-protection requirements.

## Location privacy

Future live location tracking must be limited to legitimate operational purposes.

Customer and rider locations must not be exposed to unauthorized users.

Location collection should stop when it is no longer required for an active service, subject to justified retention policies.

---

# 21. Maps, GPS and Dispatch

The intended production dispatch system will connect customers with eligible available riders.

## Planned capabilities

- GPS location collection.
- Nearby rider discovery.
- Pickup and destination selection.
- Route calculation.
- Distance estimation.
- Estimated arrival times.
- Rider assignment.
- Live trip tracking.
- Delivery progress.
- Service-area restrictions.
- Location update authorization.
- Handling unavailable riders.
- Reassignment after cancellation.

Existing MapView components are demonstration or presentation foundations and must not be represented as genuine live GPS tracking.

Production mapping providers and associated costs remain subject to technical and business approval.

---

# 22. Communication and Notifications

## Planned communication features

- Customer-to-rider communication.
- Customer-to-seller communication where appropriate.
- In-app messaging.
- Phone contact.
- Multilingual translation.
- Support messaging.

## Planned notifications

- New service requests.
- Rider assignment.
- Rider arrival.
- Shopping progress.
- Product substitution requests.
- Order updates.
- Payment confirmation.
- Delivery confirmation.
- Cancellation updates.
- Refund updates.
- Low-stock reminders.
- Seller verification updates.
- Rider verification updates.
- Payout notifications.

Firebase Cloud Messaging may be used for future push-notification infrastructure.

Notification functionality must be verified before being advertised as operational.

---

# 23. Design System

Motari Wawe uses a locally inspired visual identity.

## Brand identity

- Green and sisal color palette.
- Existing Motari Wawe logo.
- Authentic local food photography.
- Clear RWF pricing.
- Practical mobile-first interfaces.
- Consistent visual hierarchy.
- Accessible interaction patterns.
- Light and dark themes.

## Design principles

- Shopping before promotion.
- Actions before decorative statistics.
- Genuine data before simulated metrics.
- Clear labels before ambiguous icons.
- Consistent spacing.
- Readable typography.
- Responsive layouts.
- Accessible touch targets.
- Natural user-facing language.
- Minimal unnecessary decoration.

## Current styling architecture

The repository contains two styling foundations:

1. Existing custom CSS used by current application screens.
2. Tailwind CSS v4 and shadcn/ui infrastructure prepared for future development.

The Phase 8 audit identified 26 shadcn component files that were not imported by genuine application screens at the time of review.

The recommended architectural direction is to preserve stable custom CSS interfaces and gradually adopt existing Tailwind and shadcn components for new production systems.

## Shared design tokens

The application uses shared tokens for:

- Brand colors.
- Semantic colors.
- Typography.
- Spacing.
- Borders.
- Border radii.
- Shadows.
- Responsive layouts.
- Interaction states.
- Light and dark themes.

Misleading legacy spacing-token names have been aliased to correctly named equivalents without changing their existing computed dimensions.

## Accessibility improvements

Completed improvements include:

- Correct semantic page headings.
- Visible keyboard focus.
- Disabled-button visibility.
- Improved dark-mode contrast.
- Responsive category labels.
- Accessible category touch targets.
- Reduced horizontal overflow.
- Clearer loading and error states.

Full screen-reader and WCAG compliance verification remains pending.

---

# 24. Responsive Design

Motari Wawe supports mobile, tablet and desktop layouts.

## Mobile

- Compact application headers.
- Visible search.
- Touch-friendly categories.
- Product grids.
- Labeled bottom navigation.
- Mobile-first rider workspace.
- Responsive forms.
- Mobile checkout.

## Tablet

- Expanded content layouts.
- Additional product columns.
- Improved spacing.
- Responsive navigation.

## Desktop

- Adaptive marketplace grids.
- Two-column product detail layouts.
- Two-column cart layouts.
- Seller sidebar navigation.
- Administrative workspace layouts.
- Wider content areas.

## Tested viewport widths

Previous design phases have exercised widths including:

320px, 360px, 375px, 390px, 414px, 768px, 1024px, 1280px, 1440px and 1920px.

Testing coverage varies by phase and screen.

---

# 25. Android Application

Motari Wawe uses Capacitor to package the React application as a native Android application.

## Android configuration

- Application package: `com.motariwawe.app`
- Native build system: Gradle.
- Development environment: Android Studio.
- Tested device: Pixel 10 Pro XL emulator.

## Verified Android workflows

- Application build.
- Capacitor synchronization.
- Debug APK installation.
- Application launch.
- Marketplace browsing.
- Category navigation.
- Physical horizontal swiping.
- Search.
- Light and dark themes.
- Bottom navigation.
- Product details using local fixtures.
- Cart interaction using local fixtures.
- Product image upload and publishing against a local Firebase emulator.

## Current Android limitation

The regular installed APK has no Firebase configuration.

An isolated fixture APK has been used to test populated marketplace functionality against a local Firebase emulator.

Production-connected Android functionality remains subject to environment configuration and integration verification.

---

# 26. Environment Configuration

The project distinguishes multiple environments.

## Local development

Used for frontend development and local debugging.

## Local Firebase emulators

Used for isolated authentication, database, storage and backend integration testing.

## Investor demonstration

Contains clearly labeled synthetic workflows and sample records.

Demonstration functionality must remain isolated from production operations.

## Staging

Used for authorized pre-production integration testing.

A separate staging Firebase project has been identified as `motari-wawe-staging`.

Shared staging services must not receive synthetic test writes without authorization.

## Production

Intended for genuine customer, seller and rider operations.

Production must not contain:

- Fake marketplace listings.
- Simulated payment confirmations.
- Unauthorized role-switching controls.
- Demonstration financial records.
- Test credentials.
- Development-only administrative privileges.

---

# 27. Getting Started

## Prerequisites

- Git.
- Node.js.
- pnpm.
- Firebase CLI.
- Java for Firebase emulators.
- Android Studio for mobile development.
- Android SDK.
- Authorized Firebase configuration.

## Runtime compatibility notice

The latest environment audit identified:

| Configuration | Runtime |
|---|---|
| Firebase Functions declaration | Node 20 |
| Project `.mise.toml` | Node 22 |
| Active development runtime | Node 24.18.0 |
| Java runtime | Java 21 |

An isolated P0 test run on Node 24 has been authorized.

Successful Node 24 testing will not establish Node 20 runtime compatibility.

A canonical supported runtime must be selected and aligned across local development, CI/CD, Firebase Functions and production deployment.

## Install dependencies

For a new development environment, use the repository's existing lockfile.

```bash
pnpm install --frozen-lockfile
```

Install backend dependencies according to the Functions directory's package-manager configuration and lockfile.

Do not unnecessarily reinstall dependencies in an already configured environment.

## Start development server

```bash
pnpm dev
```

Use the local URL printed by Vite.

## TypeScript verification

```bash
pnpm exec tsc --noEmit
```

## Production build

```bash
pnpm build
```

## Staging build

```bash
pnpm build:staging
```

## Synchronize Android

```bash
pnpm exec cap sync android
```

## Open Android Studio

```bash
pnpm exec cap open android
```

## Build Android debug APK

```bash
cd android
./gradlew :app:assembleDebug
```

## Install Android debug APK

With an authorized emulator or device connected:

```bash
adb install -r app/build/outputs/apk/debug/app-debug.apk
```

The APK output location should be confirmed from the actual Gradle build.

## Firebase environment variables

Create local environment configuration using the repository's existing environment-variable definitions.

Do not commit private credentials.

Firebase client configuration and backend payment secrets must be treated differently. Private payment-provider keys and service-account credentials must never be included in frontend environment variables.

The exact required variable names should be documented from the current repository rather than guessed.

---

# 28. Testing Strategy

Motari Wawe uses multiple verification approaches.

## Source-code verification

- TypeScript checks.
- Security rule inspection.
- Dependency inspection.
- Environment configuration inspection.
- Business-logic review.

## Unit testing

- Payment-provider adapter tests.
- Existing backend utility tests.
- Future frontend component tests.

## Integration testing

- Firebase Authentication.
- Firestore operations.
- Storage operations.
- Cloud Functions.
- Product publishing.
- Product ownership.
- Order creation.
- Inventory reservations.
- Payment verification.
- Refund authorization.
- Account isolation.

## Browser testing

- Chromium DevTools.
- Responsive viewport testing.
- Console inspection.
- Computed-style measurements.
- Theme switching.
- Keyboard interaction.
- Visual regression screenshots.

## Android testing

- APK builds.
- Emulator installation.
- Application launch.
- Touch interaction.
- Physical swiping.
- Navigation.
- WebView inspection.
- Isolated Firebase fixture testing.

## Payment testing

- Mocked provider responses.
- Webhook validation.
- Duplicate payment events.
- Failed-payment behavior.
- Reservation expiration.
- Amount and currency mismatches.
- Late-payment behavior.
- Authorized refunds.

Actual provider sandbox and live-payment tests must be recorded separately.

## Testing restrictions

- No unauthorized production writes.
- No real customer data in test fixtures.
- No real payments during automated testing.
- No weakening of security rules to pass tests.
- No fabricated test results.
- No unsupported claims of production readiness.

---

# 29. Production Engineering Roadmap

## P0 — Firebase Testing Infrastructure

**Status: Partially complete; isolated execution authorized.**

Completed:

- Development environment investigation.
- Identification of Node runtime inconsistency.
- Verification that required installed dependencies resolve.
- Resolution of the earlier loopback blocker.
- Identification of incomplete emulator launcher configuration.
- Preparation of isolated testing commands.

Next:

- Start required Firebase emulators.
- Use explicit project `demo-motari-wawe`.
- Execute isolated backend integration tests.
- Verify Authentication, Firestore, Functions and Storage.
- Verify seller-to-customer product publishing.
- Verify actual authenticated cart isolation.
- Verify multi-tab account switching.
- Verify legacy cart migration.
- Verify payment and inventory security.
- Produce a verified production feature matrix.

Testing must use synthetic data, mocked payments and isolated local networking.

## P1 — Production Administration

- Genuine admin authentication.
- Role-based permissions.
- User management.
- Seller management.
- Rider management.
- Order management.
- Financial monitoring.
- Refund operations.
- Verification workflows.
- Audit logs.
- Operational reporting.

## P2 — Rider Registration and Verification

- Rider profiles.
- Identity verification.
- Motorcycle documentation.
- Driving licence verification.
- Approval workflows.
- Account eligibility.

## P3 — Rider Availability and Service Requests

- Online and offline status.
- Nearby rider discovery.
- Service requests.
- Request acceptance.
- Assignment logic.
- Cancellation handling.

## P4 — Ride, Shopping and Delivery Lifecycle

- Genuine ride requests.
- Genuine Mpahira requests.
- Package delivery requests.
- Validated service-state transitions.
- Shopping receipts.
- Customer approvals.
- Delivery confirmation.

## P5 — GPS Tracking and Dispatch

- Secure rider location updates.
- Route information.
- Rider discovery.
- Arrival estimates.
- Live tracking.
- Location privacy.

## P6 — Seller Verification

- Seller identity.
- Business information.
- Verification documents.
- Approval workflows.
- Seller eligibility.

## P7 — Financial Settlement

- Seller payouts.
- Rider payouts.
- Commission calculations.
- Financial ledgers.
- Settlement statements.
- Reconciliation.

## P8 — Refunds and Disputes

- Buyer refund requests.
- Supporting evidence.
- Dispute management.
- Administrative resolution.
- Financial adjustments.

## P9 — Communication and Notifications

- Push notifications.
- Service updates.
- Customer communication.
- Seller communication.
- Rider communication.
- Support notifications.

## P10 — Frontend Consolidation

- Reduce oversized application components.
- Separate role-specific modules.
- Gradually adopt reusable UI components.
- Remove obsolete demonstration functionality after production replacements exist.
- Consolidate routing and shared state.
- Remove verified unused dependencies where appropriate.

## P11 — Commercial Launch Preparation

- Production security audit.
- Payment-provider verification.
- Financial reconciliation testing.
- Performance testing.
- Accessibility testing.
- Legal and operational readiness.
- Privacy documentation.
- Support procedures.
- Production deployment preparation.
- Controlled pilot launch.

---

# 30. Design Improvement History

Eight original design improvement phases have been completed.

| Phase | Improvement |
|---|---|
| Phase 1 | Cart and checkout responsiveness |
| Phase 2 | Demo and production separation |
| Phase 3 | Administrative demonstration redesign |
| Phase 4 | Rider demonstration redesign |
| Phase 5 | Buyer and seller consistency |
| Phase 6 | Adaptive layouts and removal of generic design patterns |
| Phase 6B | Account-specific cart isolation |
| Phase 7 | Brand identity and seller desktop navigation |
| Phase 8 | Design system consolidation and accessibility foundations |

Additional marketplace home refinement has been completed.

## Reported design assessments

| Assessment | Rating |
|---|---|
| Original application design audit | 61/100 |
| Phase 6 design assessment | 65/100 |
| Phase 7 design assessment | 68/100 |
| Phase 8 design assessment | 68/100 |
| Original Android marketplace home | 7.5/10 |
| Refined Android marketplace home | 9.0/10 |
| Seller interface spot check | 8.0/10 |
| Rider demonstration spot check | 7.5/10 |
| Admin demonstration spot check | 8.0/10 |

These scores represent different review scopes and must not be combined into an overall production-readiness score.

Design Phases 9 and 10, covering full regression testing and an independent final audit, remain deferred until production engineering progresses.

---

# 31. Marketplace Home Refinement Results

The Android marketplace was redesigned to prioritize shopping.

## Completed improvements

- Removed oversized promotional banner.
- Removed redundant category navigation button.
- Moved categories directly below search.
- Preserved ten existing photo categories.
- Implemented two complete mobile category groups.
- Added More and Previous controls.
- Prevented awkward category-label clipping.
- Consolidated repeated product sections into one product grid.
- Added Newest and Popular sorting.
- Improved dark-mode price contrast.
- Improved marketplace loading and error states.
- Corrected narrow-screen horizontal overflow.

## Measured results

| Measurement | Before | After |
|---|---:|---:|
| Category section position | 359px | 118px |
| Product section position | 517.6px | 271.6px |
| Promotional panel height | 198px | Removed |
| Customer home design rating | 7.5/10 | 9.0/10 |

The product section starts 246 CSS pixels earlier.

The first populated product row was fully visible without scrolling on the tested Pixel emulator.

Populated marketplace testing used isolated Firebase emulator fixtures rather than production listings.

---

# 32. Current Implementation Status

| Feature | Current status |
|---|---|
| React web application | Implemented |
| Android application | Implemented and emulator-tested |
| iOS application | Infrastructure; release verification pending |
| Customer marketplace | Implemented |
| Product search | Implemented |
| Category navigation | Implemented |
| Product details | Implemented |
| RWF formatting | Implemented |
| Seller product publishing | Implemented; locally tested |
| Product image upload | Implemented; locally tested |
| Image compression | Implemented |
| Product stock management | Implemented foundation |
| Shopping cart | Implemented |
| Cart account isolation | Implemented; additional integration tests pending |
| Checkout | Implemented foundation |
| Order creation | Implemented foundation |
| Payment integration | Implemented architecture; verification pending |
| Inventory reservation | Implemented |
| Inventory restoration | Implemented foundation |
| Restricted refund operations | Partial production implementation |
| Buyer refund requests | Missing |
| Seller verification | Missing |
| Seller payouts | Missing |
| Rider payouts | Missing |
| Saved shopping lists | Demo only |
| Mpahira personal shopping | Demo only |
| Motorcycle ride-hailing | Demo only |
| Package delivery | Demo only |
| Rider dashboard | Demo only |
| Full administrative dashboard | Demo only |
| Production rider backend | Missing |
| Production admin backend | Missing except narrow refund operations |
| Live GPS tracking | Planned |
| Production dispatch | Planned |
| AI translation | Planned |
| AI product recognition | Planned |
| Business logistics services | Planned |
| Tourism assistance | Planned |
| Dark mode | Implemented |
| Responsive design | Implemented and tested |
| Full accessibility compliance | Not yet verified |
| Production launch readiness | Not ready |

---

# 33. Known Limitations and Technical Debt

- The regular Android APK lacks Firebase configuration.
- Comprehensive P0 backend verification remains incomplete.
- Node runtime declarations are inconsistent.
- Genuine production administration is missing.
- Genuine production rider infrastructure is missing.
- Seller and rider settlements are missing.
- Buyer-initiated refunds are missing.
- Seller and rider verification systems are missing.
- Live GPS tracking is not implemented.
- Saved shopping lists remain a demonstration.
- Actual payment-provider sandbox and live-payment verification remain outstanding.
- Full screen-reader testing remains outstanding.
- Production catalog variation remains untested.
- The project contains substantial legacy prototype code.
- The application has parallel styling foundations.
- The repository does not currently have a dedicated frontend test runner according to the latest review.
- Some product and category images depend on source URL availability.
- The public product feed does not currently expose a seller display name.
- Final commercial, legal and operational readiness has not been established.

---

# 34. Social and Economic Impact

Motari Wawe aims to create positive economic opportunities in Rwanda.

## Expected impact

- Increased earning opportunities for independent riders.
- Improved digital visibility for small merchants.
- Improved market access for farmers.
- Greater convenience for customers.
- Reduced time spent on everyday shopping.
- Improved access to local products.
- Increased participation in digital commerce.
- Improved accessibility for international visitors.
- Opportunities for youth entrepreneurship.
- Greater inclusion of merchants with limited technical experience.

## Proposed impact indicators

- Number of active sellers.
- Number of active riders.
- Number of farmers connected.
- Number of completed orders.
- Number of completed deliveries.
- Seller sales growth.
- Rider earnings.
- Customer retention.
- Average delivery completion time.
- Customer satisfaction.
- Number of women participating in the platform.
- Number of youth earning income through the platform.

These are intended impact indicators, not claims of achieved results.

---

# 35. Commercial and Regulatory Readiness

Before commercial launch, Motari Wawe must establish appropriate legal and operational foundations.

Areas requiring review include:

- Company registration and ownership.
- Intellectual property ownership.
- Shareholder agreements.
- Transportation-related requirements.
- Courier and delivery requirements.
- Payment-provider agreements.
- Centralized payment and settlement requirements.
- Applicable tax obligations.
- Consumer protection.
- Data protection.
- Rider insurance and eligibility.
- Seller terms.
- Customer terms.
- Refund and cancellation policies.
- Privacy policy.
- Prohibited products and services.
- Incident management.
- Financial reconciliation.
- Customer support procedures.

Company registration, licences and regulatory compliance must be confirmed before being represented as complete.

---

# 36. Documentation and Audit Reports

The project maintains development audit reports under the `audit/` directory.

## Design documentation

- AI appearance audit.
- Visual pattern matrix.
- Page-by-page design review.
- Design scorecards.
- Checkout responsiveness.
- Demo and production separation.
- Administrative feature matrix.
- Rider feature matrix.
- Marketplace feature matrix.
- Cart account isolation.
- Brand guidelines.
- Design token inventory.
- Shared component library.
- Accessibility foundations.
- Frontend architecture roadmap.
- Marketplace home refinement.
- Production engineering roadmap.

## Production engineering documentation

- P0 environment audit.
- Emulator setup.
- Environment isolation.
- Backend test results.
- Firebase security review.
- Payment verification.
- Cart isolation tests.
- Marketplace integration tests.
- Production feature matrix.
- P1 administration implementation plan.
- Production engineering plan.

Some production engineering reports are pending completion as part of P0.

---

# 37. Development Guidelines

All contributors must follow the project's engineering standards.

- Preserve working functionality.
- Use TypeScript consistently.
- Reuse established design tokens.
- Avoid unnecessary complete rewrites.
- Keep business logic separate from presentation where practical.
- Validate sensitive operations on the backend.
- Preserve account-specific data ownership.
- Maintain transaction integrity.
- Use genuine data in production.
- Clearly label demonstration functionality.
- Never fabricate financial records.
- Never expose credentials.
- Do not weaken security rules.
- Use isolated environments for synthetic testing.
- Document significant architectural decisions.
- Test mobile and desktop layouts.
- Verify light and dark themes.
- Maintain accessibility.
- Preserve unrelated uncommitted work.
- Avoid repository-wide formatting during targeted changes.
- Request approval before significant financial or architectural changes.

---

# 38. Contribution Workflow

1. Review the relevant implementation plan.
2. Inspect existing functionality.
3. Identify the exact problem.
4. Record the initial working-tree state.
5. Implement a targeted solution.
6. Run applicable tests.
7. Verify security and business-logic integrity.
8. Capture screenshots for visual changes.
9. Document results.
10. Submit changes for review.

Contributions must distinguish implemented functionality from planned features.

---

# 39. Project Ownership and Licence

Motari Wawe is an actively developed commercial technology project.

Project ownership, intellectual property arrangements, contributor permissions and licensing terms must be established through the applicable company and contractual documentation.

No open-source licence is implied by the presence of a README.

Unauthorized copying, redistribution or commercial use is subject to applicable law and the project's established ownership and licensing terms.

---

# 40. Final Product Direction

Motari Wawe aims to become more than a motorcycle booking application.

It is intended to serve as an integrated local commerce, mobility, personal shopping and last-mile logistics ecosystem.

The platform's long-term value comes from connecting:

- Customers who need convenient everyday services.
- Independent riders seeking flexible earning opportunities.
- Local merchants seeking digital customers.
- Farmers seeking improved market access.
- Businesses requiring reliable logistics.
- Tourists seeking accessible local services.

The immediate development priority is to establish genuine, secure and financially reliable marketplace operations, followed by production administration, rider services, personal shopping, delivery tracking and financial settlement.

**Motari Wawe — Connecting people, products and possibilities.**

