# USDT Withdrawal System

Тестовое задание. 

## Быстрый старт

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account (free tier available)

### Установка

```bash
npm install
```

### Установка окружения

Create a `.env.local` file in the project root with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

To get these values:
1. Go to [Supabase Dashboard](https://app.supabase.com)
2. Select your project
3. Click Settings → API
4. Copy the Project URL and anon public key

### Запуск приложения

Development mode:
```bash
npm run dev
```

Navigate to `http://localhost:3000`

Production build:
```bash
npm run build
npm run start
```

## Запуск тестов

Запустить все тесты:
```bash
npm test
```

Запустить тесты в watch mode:
```bash
npm test -- --watch
```

Запустить тесты с UI:
```bash
npm test:ui
```

### Покрытие тестов

- **Happy Path Test**: Successful withdrawal submission with state validation
- **API Error Handling**: 409 Conflict response with user-friendly error messages
- **Double Submit Protection**: Prevents duplicate submissions through debouncing and state checks
- **State Transitions**: Validates idle → loading → success/error state flow
- **Reset Functionality**: Clears state properly for new submissions