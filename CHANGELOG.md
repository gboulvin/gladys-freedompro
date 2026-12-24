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

## [1.1.0] - 2026-12-09

### Added

- Freedompro cloud integration: lights (on/off, brightness, hue, saturation), plugs and switches, shutters and sensors (temperature, humidity, light level, motion, presence, door/window, smoke), discovered from the account API key.
- Scene triggers `motion_detected`, `smoke_detected` and `opening_changed`, scene actions `refresh_accessories` and `set_shutter_position`, and the `accessories_status` dashboard widget.
- `test_connection` button in the Configuration screen.
- Documentation and manifest texts in English, French, German and Spanish; cover image.

### Changed

- The SDK `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

### Removed

- The demo devices, weather driver and demo widget of the template.

[Unreleased]: https://github.com/gboulvin/gladys-freedompro/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-freedompro/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-freedompro/releases/tag/v1.1.0
