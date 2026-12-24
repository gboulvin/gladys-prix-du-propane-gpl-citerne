# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-18

### Added

- First version of the Prix du propane / GPL citerne integration: GPL tank device (price per kg, planned refill cost, full tank cost) for Antargaz, Primagaz and Butagaz, with an optional https price feed and a fixed-price override.
- Scene trigger `price_changed`, scene actions `refresh_prices` and `estimate_refill`, dashboard widget `tank_cost`.
- Manifest texts and documentation in English, French, German and Spanish; new cover image.

### Removed

- The template demo devices, the Open-Meteo weather example and their manifest entries, tests and documentation.

### Changed

- The SDK is at its latest version (`@gladysassistant/integration-sdk` 0.16.1).

[Unreleased]: https://github.com/gboulvin/gladys-prix-du-propane-gpl-citerne/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-prix-du-propane-gpl-citerne/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-prix-du-propane-gpl-citerne/releases/tag/v1.1.0
