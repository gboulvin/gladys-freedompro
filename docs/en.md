# Freedompro

Freedompro home automation accessories via the cloud: lights, plugs, shutters, sensors

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Freedompro** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab, paste the **API key** of your Freedompro account (found in the Freedompro mobile app) and save. Use **Test the connection** to check the key. The optional **Refresh interval** sets how often states are read (60 s minimum). The integration works through the Freedompro cloud: it needs an internet connection and has no local mode.

## Usage

In the **Discovery** tab, add the accessories of your account. Supported accessories: lights (on/off, brightness, hue, saturation), plugs and switches, shutters (position), and sensors (temperature, humidity, light level, motion, presence, door/window contact, smoke). Other accessory types are ignored. Sensor states are read by polling the cloud, so a change can take up to the refresh interval to show up.

## Scenes and dashboards

- **Triggers**: _Motion detected_, _Smoke detected_, _Door or window changed_ (with the new state), each filterable by sensor.
- **Actions**: _Refresh accessories_ (returns how many were updated) and _Set shutter position_ (0 to 100).
- **Widget** _Freedompro status_: cloud connection, accessory count and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-freedompro/issues).
