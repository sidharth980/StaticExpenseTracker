# Expense Tracker React App

A modern React TypeScript application for tracking, analyzing, and splitting expenses. This is a refactored version of the original HTML file, converted into a proper React application with component-based architecture.

## Features

- ✅ Add and manage transactions with categories and accounts
- ✅ Split expenses between people
- ✅ Visual expense breakdown with interactive pie charts
- ✅ CSV import/export functionality
- ✅ Monthly expense filtering
- ✅ Real-time statistics and split calculations
- ✅ Responsive design with modern UI

## Project Structure

```
src/
├── components/           # React components
│   ├── TransactionForm.tsx    # Form for adding new transactions
│   ├── TransactionList.tsx    # List of all transactions
│   ├── ExpenseChart.tsx       # Pie chart visualization
│   └── FileOperations.tsx     # CSV import/export and stats
├── hooks/               # Custom React hooks
│   └── useTransactions.ts     # Transaction management logic
├── styles/              # CSS stylesheets
│   ├── globals.css           # Global styles
│   ├── TransactionList.css   # Transaction list styles
│   ├── FileOperations.css    # File operations styles
│   └── Chart.css            # Chart component styles
├── types/               # TypeScript type definitions
│   └── Transaction.ts        # Transaction interfaces and types
├── App.tsx              # Main application component
└── index.tsx            # Application entry point
```

## Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm start
   ```

3. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

### Available Scripts

- `npm start` - Runs the app in development mode
- `npm build` - Builds the app for production
- `npm test` - Launches the test runner
- `npm eject` - Ejects from Create React App (one-way operation)

## Key Improvements from Original HTML

### Architecture
- **Component-based**: Separated into reusable React components
- **TypeScript**: Full type safety and better developer experience
- **Custom hooks**: Centralized state management with `useTransactions`
- **Modular CSS**: Component-specific stylesheets

### Code Organization
- **Type definitions**: Proper TypeScript interfaces for all data structures
- **Separation of concerns**: Logic, UI, and styling are properly separated
- **Reusable components**: Each component has a single responsibility

### Developer Experience
- **Hot reloading**: Instant updates during development
- **Type checking**: Compile-time error detection
- **Modern tooling**: ESLint, Prettier, and other development tools
- **Build optimization**: Production-ready builds with code splitting

## Usage

### Adding Transactions
1. Fill out the transaction form with date, description, amount, category, and account
2. Optionally mark as a split expense
3. Click "Add Transaction"

### Managing Data
- **Import CSV**: Upload a CSV file with transaction data
- **Export CSV**: Download all transactions as a CSV file
- **Clear All**: Remove all transactions (with confirmation)

### Viewing Analytics
- **Monthly Chart**: Select a month to view expense breakdown by category
- **Split Status**: See how much each person owes for split expenses
- **Statistics**: View total transactions and total spent

## CSV Format

When importing/exporting CSV files, use this format:
```csv
id,date,description,amount,category,account,isSplit
1,2023-12-01,Lunch,15.50,Food,Credit Card,false
2,2023-12-01,Gas,45.00,Transport,Debit Card,true
```

## Technologies Used

- **React 18** - UI framework
- **TypeScript** - Type safety and better development experience
- **Chart.js** - Interactive charts and visualizations
- **PapaParse** - CSV parsing and generation
- **CSS3** - Modern styling with gradients and animations

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is open source and available under the MIT License.
