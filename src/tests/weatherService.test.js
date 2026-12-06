import { describe, it, expect, vi, afterEach } from 'vitest';
import { getWeather } from '../services/weatherService';

describe('Weather API Service', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns formatted weather data', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          current: {
            temperature_2m: 74.6,
            relative_humidity_2m: 60,
            wind_speed_10m: 8.3,
            weather_code: 0,
          },
        }),
      })
    );

    const weather = await getWeather();

    expect(weather).toEqual({
      temperature: 75,
      humidity: 60,
      wind: 8,
      code: 0,
      location: 'Newberry, SC',
    });
  });

  it('handles unsuccessful HTTP responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      })
    );

    await expect(getWeather()).rejects.toThrow(
      'Unable to load weather information'
    );
  });

  it('handles network failures', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockRejectedValue(
        new Error('Network error')
      )
    );

    await expect(getWeather()).rejects.toThrow(
      'Network error'
    );
  });

  it('rejects malformed API responses', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({}),
      })
    );

    await expect(getWeather()).rejects.toThrow(
      'Invalid weather information received'
    );
  });
});