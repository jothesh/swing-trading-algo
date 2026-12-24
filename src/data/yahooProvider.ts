import YahooFinance from "yahoo-finance2";
import { Candle } from "../indicators/indicators";

const yahooFinance = new YahooFinance({ suppressNotices: ["yahooSurvey"] });

export interface LiveQuote {
  symbol: string;
  currentPrice: number;
  dayOpen: number;
  dayHigh: number;
  dayLow: number;
  volume: number;
  previousClose: number;
  timestamp: Date;
  marketState: string;
}

export async function fetchDailyHistory(
  symbol: string,
  days: number = 400
): Promise<Candle[]> {
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const result = await yahooFinance.chart(symbol, {
    period1: startDate,
    period2: endDate,
    interval: "1d",
  });

  return (result.quotes ?? [])
    .filter(
      q =>
        q.open !== null &&
        q.open !== undefined &&
        q.high !== null &&
        q.high !== undefined &&
        q.low !== null &&
        q.low !== undefined &&
        q.close !== null &&
        q.close !== undefined
    )
    .map(q => ({
      date: formatDate(new Date(q.date)),
      open: q.open as number,
      high: q.high as number,
      low: q.low as number,
      close: q.close as number,
      volume: q.volume ?? 0,
    }));
}

export async function fetchLiveQuote(
  symbol: string
): Promise<LiveQuote | null> {
  const quote = await yahooFinance.quote(symbol);

  if (!quote || quote.regularMarketPrice === undefined) {
    return null;
  }

  return {
    symbol,
    currentPrice: quote.regularMarketPrice,
    dayOpen: quote.regularMarketOpen ?? quote.regularMarketPrice,
    dayHigh: quote.regularMarketDayHigh ?? quote.regularMarketPrice,
    dayLow: quote.regularMarketDayLow ?? quote.regularMarketPrice,
    volume: quote.regularMarketVolume ?? 0,
    previousClose: quote.regularMarketPreviousClose ?? quote.regularMarketPrice,
    timestamp: quote.regularMarketTime
      ? new Date(quote.regularMarketTime)
      : new Date(),
    marketState: quote.marketState ?? "UNKNOWN",
  };
}

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
