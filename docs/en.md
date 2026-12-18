# Prix du propane / GPL citerne

Cost of a propane (LPG) tank refill for Antargaz, Primagaz and Butagaz, computed from price scales per kg.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Prix du propane / GPL citerne** and click **Install**.
3. Wait for the container to start, then create the **GPL tank** device from the integration's device list.

## Configuration

- **Supplier**: Antargaz, Primagaz or Butagaz.
- **Tank capacity**, **current level** and **target level** (85 % at most, the legal limit).
- **Price feed URL** (optional, https): a JSON such as `{"antargaz": 2.05, "primagaz": 1.98, "butagaz": 2.1}` in € per kg. Without it, an indicative reference scale is used: set it, or a **fixed price per kg**, for real figures. If the feed fails, the reference scale is used.
- **Refresh interval**: 10 minutes minimum.

The mass is computed with a propane density of 0.51 kg/L. The figures are estimates, not a quote.

## Usage

The **GPL tank** device exposes three values: price per kg, planned refill cost and full tank cost (history kept). The **Refresh prices now** button in the configuration updates them immediately.

## Scenes and dashboards

- **Trigger** `Propane price changed`: fired when the price per kg changes between two readings (variables: supplier, old and new price, refill cost).
- **Action** `Refresh propane prices`: reads the price now (outputs: price per kg, refill cost). It never fires the trigger itself.
- **Action** `Estimate a refill cost`: cost between two levels (outputs: cost, mass in kg, price per kg).
- **Widget** `Propane tank cost`: planned refill, price per kg, supplier, price source and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-prix-du-propane-gpl-citerne/issues).
