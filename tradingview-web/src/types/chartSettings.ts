export interface ChartSettings {
  // Symbol - Candles
  colorBarsBasedOnPrevClose: boolean;
  showBody: boolean;
  upColor: string;
  downColor: string;
  showBorders: boolean;
  borderUpColor: string;
  borderDownColor: string;
  showWick: boolean;
  wickUpColor: string;
  wickDownColor: string;
  // Symbol - Data modification
  session: 'Regular trading hours' | 'Electronic trading hours';
  ethBackgroundColor: string;
  precision: 'Default' | '1/100' | '1/1000' | '1/10000' | '1/100000';
  timezone: 'UTC' | 'Exchange' | 'America/New_York' | 'Europe/London' | 'Asia/Kolkata' | 'Asia/Tokyo';

  // Status line - Instrument
  showLogo: boolean;
  showTitle: boolean;
  titleMode: 'Name' | 'Ticker' | 'Description';
  showMarketStatus: boolean;
  showOhlc: boolean;
  showBarChange: boolean;
  showVolumeStatus: boolean;
  showLastDayChange: boolean;
  showBuySell: boolean;
  // Status line - Indicators
  showIndicatorTitles: boolean;
  showIndicatorInputs: boolean;
  showIndicatorValues: boolean;
  showIndicatorBg: boolean;
  indicatorBgOpacity: number;

  // Scales and lines - Price scale
  currencyAndUnit: 'Visible on mouse over' | 'Always visible' | 'Hidden';
  scaleModes: 'Visible on mouse over' | 'Always visible' | 'Hidden';
  lockRatio: boolean;
  ratioValue: string;
  scalesPlacement: 'Auto' | 'Left' | 'Right';
  logScale: boolean;
  // Scales and lines - Price labels & lines
  noOverlappingLabels: boolean;
  plusButton: boolean;
  countdownToBarClose: boolean;
  symbolLabel: 'Value, line' | 'Value' | 'Hidden';
  symbolValueMode: 'Value according to scale' | 'Price';
  symbolLineColor: string;
  prevDayClose: 'Hidden' | 'Visible';
  prevDayCloseColor: string;
  indicatorsLabel: 'Value' | 'Name & Value' | 'Hidden';
  highAndLow: 'Hidden' | 'Visible';
  highAndLowColor: string;
  bidAndAsk: 'Hidden' | 'Visible';
  bidColor: string;
  askColor: string;
  // Scales and lines - Time scale
  dayOfWeekOnLabels: boolean;
  dateFormat: "Mon 29 Sep '97" | '2026-09-29' | '29/09/2026';
  timeHoursFormat: '24-hours' | '12-hours';
  saveLeftEdgeOnInterval: boolean;

  // Canvas - Chart basic styles
  backgroundMode: 'Solid' | 'Gradient';
  backgroundColor: string;
  backgroundGradientBottom: string;
  showGrid: boolean;
  showVertGrid: boolean;
  vertGridColor: string;
  showHorzGrid: boolean;
  horzGridColor: string;
  crosshairColor: string;
  watermarkMode: 'None' | 'Symbol' | 'Replay mode';
  watermarkColor: string;
  // Canvas - Scales & Buttons & Margins
  scaleTextColor: string;
  scaleFontSize: 10 | 11 | 12 | 13 | 14;
  scaleLineColor: string;
  navigationButtons: 'Visible on mouse over' | 'Always visible' | 'Hidden';
  paneButtons: 'Visible on mouse over' | 'Always visible' | 'Hidden';
  marginTop: number;
  marginBottom: number;
  marginRightBars: number;

  // Trading
  oneClickTrading: boolean;
  switchLimitStopOnDrag: boolean;
  executionSound: boolean;
  executionVolume: number;
  executionTone: 'Alarm Clock' | 'Chime' | 'Ping';
  onlyRejectionNotifs: boolean;
  showPositionsAndOrders: boolean;
  showReverseButton: boolean;
  tradingControlsVisibility: 'Visible on mouse over' | 'Always visible' | 'Hidden';
  projectMarketOrders: boolean;
  showPnlValue: boolean;
  positionsPnlMode: 'Money' | 'Ticks' | 'Percentage';
  bracketsPnlMode: 'Money' | 'Ticks' | 'Percentage';
  showExecutionMarks: boolean;
  showExecutionLabels: boolean;
  extendedOrderLines: boolean;
  orderAlignment: 'Left' | 'Center' | 'Right';
  tradesInSnapshots: boolean;

  // Alerts
  showAlertLines: boolean;
  alertLineColor: string;
  onlyActiveAlerts: boolean;
  alertVolume: number;
  alertSoundEnabled: boolean;
  autoHideToasts: boolean;

  // Events
  showIdeas: boolean;
  ideasFilter: 'All ideas' | 'Following';
  showSessionBreaks: boolean;
  sessionBreaksColor: string;
  showEconomicEvents: boolean;
  onlyFutureEvents: boolean;
  showEventsBreaks: boolean;
  eventsBreaksColor: string;
  showLatestNews: boolean;
  newsNotification: boolean;
  showVolume: boolean;
}

export const DEFAULT_CHART_SETTINGS: ChartSettings = {
  colorBarsBasedOnPrevClose: false,
  showBody: true,
  upColor: '#089981',
  downColor: '#f23645',
  showBorders: true,
  borderUpColor: '#131722',
  borderDownColor: '#131722',
  showWick: true,
  wickUpColor: '#131722',
  wickDownColor: '#131722',
  session: 'Electronic trading hours',
  ethBackgroundColor: '#2962ff',
  precision: 'Default',
  timezone: 'UTC',

  showLogo: true,
  showTitle: true,
  titleMode: 'Name',
  showMarketStatus: true,
  showOhlc: true,
  showBarChange: true,
  showVolumeStatus: false,
  showLastDayChange: false,
  showBuySell: true,
  showIndicatorTitles: true,
  showIndicatorInputs: true,
  showIndicatorValues: true,
  showIndicatorBg: true,
  indicatorBgOpacity: 50,

  currencyAndUnit: 'Always visible',
  scaleModes: 'Visible on mouse over',
  lockRatio: false,
  ratioValue: '1.0141826',
  scalesPlacement: 'Auto',
  logScale: false,
  noOverlappingLabels: true,
  plusButton: true,
  countdownToBarClose: true,
  symbolLabel: 'Value, line',
  symbolValueMode: 'Value according to scale',
  symbolLineColor: '#089981',
  prevDayClose: 'Hidden',
  prevDayCloseColor: '#787b86',
  indicatorsLabel: 'Value',
  highAndLow: 'Hidden',
  highAndLowColor: '#2962ff',
  bidAndAsk: 'Hidden',
  bidColor: '#f23645',
  askColor: '#2962ff',
  dayOfWeekOnLabels: true,
  dateFormat: "Mon 29 Sep '97",
  timeHoursFormat: '24-hours',
  saveLeftEdgeOnInterval: false,

  backgroundMode: 'Solid',
  backgroundColor: '#ffffff',
  backgroundGradientBottom: '#f1f5f9',
  showGrid: false,
  showVertGrid: false,
  vertGridColor: '#e2e8f0',
  showHorzGrid: false,
  horzGridColor: '#e2e8f0',
  crosshairColor: '#787b86',
  watermarkMode: 'Replay mode',
  watermarkColor: '#94a3b8',
  scaleTextColor: '#131722',
  scaleFontSize: 12,
  scaleLineColor: '#cbd5e1',
  navigationButtons: 'Visible on mouse over',
  paneButtons: 'Visible on mouse over',
  marginTop: 10,
  marginBottom: 8,
  marginRightBars: 10,

  oneClickTrading: false,
  switchLimitStopOnDrag: false,
  executionSound: false,
  executionVolume: 0.5,
  executionTone: 'Alarm Clock',
  onlyRejectionNotifs: false,
  showPositionsAndOrders: true,
  showReverseButton: true,
  tradingControlsVisibility: 'Visible on mouse over',
  projectMarketOrders: true,
  showPnlValue: true,
  positionsPnlMode: 'Money',
  bracketsPnlMode: 'Money',
  showExecutionMarks: true,
  showExecutionLabels: false,
  extendedOrderLines: true,
  orderAlignment: 'Right',
  tradesInSnapshots: false,

  showAlertLines: true,
  alertLineColor: '#2962ff',
  onlyActiveAlerts: true,
  alertVolume: 0.5,
  alertSoundEnabled: true,
  autoHideToasts: true,

  showIdeas: false,
  ideasFilter: 'All ideas',
  showSessionBreaks: false,
  sessionBreaksColor: '#94a3b8',
  showEconomicEvents: true,
  onlyFutureEvents: true,
  showEventsBreaks: false,
  eventsBreaksColor: '#2962ff',
  showLatestNews: true,
  newsNotification: false,
  showVolume: true,
};
