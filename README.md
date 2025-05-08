# My React App (V1.1)

A comprehensive React application with authentication, user management, analytics dashboard, and theming capabilities.

> **Note**: This is V1.1 of this project and is designed to work specifically with V1.1 of the Flask backend API available at [https://github.com/Santi-49/my-flask-api/releases/tag/V1.1](https://github.com/Santi-49/my-flask-api/releases/tag/V1.1)

## Features

### Core Functionality

- **Authentication System**: Secure login with JWT token-based authentication
- **User Management**: Add, edit and manage user accounts with different permission levels
- **Theme Switching**: Toggle between light and dark themes
- **Responsive Design**: Built with Bootstrap for responsive layouts

### Key Components

- **Dashboard**: Home page with overview of system status
- **User Management**: Admin panel for managing users with different permission levels
- **Usage Analytics**: Interactive charts and statistics for monitoring system usage
- **Settings Panel**: Various application settings including theme preferences
- **Database View**: Data visualization for database content
- **Logs Viewer**: System logs with filtering capabilities

### Advanced Features

- **GridStack Integration**: Dynamic, draggable dashboard widgets
- **Interactive Charts**: Data visualization through Canvas.js
- **GDPR Compliance**: Cookie consent management system
- **reCAPTCHA Integration**: Protection against unauthorized access
- **Permission-based Access Control**: Different views based on user roles

## Tech Stack

- **Frontend Framework**: React 19
- **Build Tool**: Vite 6
- **Routing**: React Router DOM 7
- **Styling**: Bootstrap 5 with custom CSS
- **Charts/Visualization**: Canvas.js
- **HTTP Client**: Axios
- **Date/Time Handling**: Moment.js, date-fns
- **Grid Layout**: GridStack
- **Form Validation**: React Google reCAPTCHA
- **Development Tools**: ESLint, Tailwind CSS

## Environment Variables

The application requires the following environment variables to be set in a `.env` file:

```bash
VITE_API_URL=http://your-backend-api-url
VITE_SITE_KEY=recaptcha_site_key  # Required for reCAPTCHA component
```

## Installation

1. Clone the repository:

   ```bash
   git clone [repository-url]
   cd my-react-app
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory with required environment variables

## Development

To run the application in development mode:

```bash
npm run dev
```

This will start the development server, typically at `http://localhost:5173` with hot module replacement enabled.

## Building for Production

To build the application for production:

```bash
npm run build
```

This creates optimized production files in the `dist` directory.

## Preview Production Build

To preview the production build locally:

```bash
npm run preview
```

## Linting

To run ESLint checks:

```bash
npm run lint
```

## Project Structure

```bash
my-react-app/
│
├── public/                # Static assets
│   ├── ima/              # SVG icons and images
│   └── fonts/            # Ubuntu font family
│
├── src/
│   ├── api/              # API communication layer
│   ├── components/       # Reusable components
│   │   ├── Auth/         # Authentication components
│   │   ├── Chart/        # Chart visualization components
│   │   ├── CookieConsent/# GDPR cookie consent implementation
│   │   ├── FlashMessages/# Notification system
│   │   ├── Form/         # Form components
│   │   ├── GridStack/    # Dashboard grid layout system
│   │   ├── Sidebar/      # Navigation sidebar
│   │   └── Table/        # Data table components
│   │
│   ├── pages/            # Application pages
│   │   └── core/         # Main application pages
│   │       ├── Settings/ # Settings-related pages
│   │       └── Usage/    # Usage analytics pages
│   │
│   ├── App.jsx           # Main application component
│   ├── App.css           # Global styles
│   └── main.jsx          # Application entry point
│
├── libs/                 # Custom libraries
│   └── gridstack-react/  # GridStack React integration
│
├── .env                  # Environment variables (create this file)
├── index.html            # HTML entry point
├── vite.config.js        # Vite configuration
├── tailwind.config.js    # Tailwind CSS configuration
└── eslint.config.js      # ESLint configuration
```

## Authentication Levels

The application uses a permission-based system:

- **Level 0**: Not Active (Inactive users)
- **Level 1**: Basic User
- **Level 2**: Super User (Can access Database)
- **Level 3**: Moderator (Can manage users)
- **Level 4**: Super Moderator (Can access logs)
- **Level 5**: Admin (Full access)

## Frontend-Backend Integration

This application is designed to communicate with a backend API server. The API endpoints include:

- Authentication: `/login`, `/logout`, `/id`
- User management: `/get_users`, `/get_user/:id`, `/edit_user/:id`, `/add_user`
- Settings: `/change_theme`, `/change_user_details`, `/change_password`
- Analytics: `/get_logs`, `/get_usage`, `/delete_log/:id`, `/delete_all_logs`

## Browser Compatibility

The application is designed to work with modern browsers that support ES6+ features.

## License

See the Ubuntu font license in `public/fonts/Ubuntu/UFL.txt` for font usage rights.
