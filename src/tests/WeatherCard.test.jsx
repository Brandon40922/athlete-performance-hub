import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import WeatherCard from '../components/WeatherCard';
import { getWeather } from '../services/weatherService';

vi.mock('../services/weatherService', () => ({
  getWeather: vi.fn(),
}));

describe('WeatherCard Component', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('displays a loading message', () => {
    getWeather.mockReturnValue(new Promise(() => {}));

    render(<WeatherCard />);

    expect(
      screen.getByText('Loading live weather...')
    ).toBeInTheDocument();
  });

  it('displays successful weather data', async () => {
    getWeather.mockResolvedValue({
      temperature: 75,
      humidity: 60,
      wind: 8,
      code: 0,
      location: 'Newberry, SC',
    });

    render(<WeatherCard />);

    expect(
      await screen.findByText('75°F')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Newberry, SC')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Humidity: 60%')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Wind: 8 mph')
    ).toBeInTheDocument();
  });

  it('displays an error when the API fails', async () => {
    getWeather.mockRejectedValue(
      new Error('Network failure')
    );

    render(<WeatherCard />);

    expect(
      await screen.findByRole('alert')
    ).toHaveTextContent(
      'Weather is currently unavailable.'
    );

    expect(
      screen.queryByText('Loading live weather...')
    ).not.toBeInTheDocument();
  });
});