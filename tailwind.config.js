/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './site/index.html',
    './site/index.js',
    './site/admin/index.html',
    './site/admin/admin.js'
  ],
  theme: {
    extend: {
      colors: {
        'success': '#2E6F40',
        'warning': '#A15C07',
        'light-primary': '#34503E',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#4B6855',
        'light-on-primary-container': '#F5FFF5',
        'light-secondary': '#875041',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#FFDBD1',
        'light-on-secondary-container': '#502417',
        'light-tertiary': '#654043',
        'light-on-tertiary': '#FFFFFF',
        'light-error': '#BA1A1A',
        'light-on-error': '#FFFFFF',
        'light-error-container': '#FFDAD6',
        'light-on-error-container': '#93000A',
        'light-background': '#FBF9F5',
        'light-on-background': '#1B1C1A',
        'light-surface': '#FBF9F5',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#F5F3EF',
        'light-surface-container': '#EFEEEA',
        'light-surface-container-high': '#EAE8E4',
        'light-on-surface': '#1B1C1A',
        'light-on-surface-variant': '#424843',
        'light-outline': '#727973',
        'light-outline-variant': '#C2C8C1',
        'dark-primary': '#AECEB7',
        'dark-on-primary': '#1A3626',
        'dark-primary-container': '#4B6855',
        'dark-on-primary-container': '#C5E5CE',
        'dark-secondary': '#FDB5A3',
        'dark-on-secondary': '#502417',
        'dark-secondary-container': '#6B392C',
        'dark-on-secondary-container': '#FFDBD1',
        'dark-tertiary': '#EDBABD',
        'dark-on-tertiary': '#48272A',
        'dark-error': '#FFB4AB',
        'dark-on-error': '#690005',
        'dark-error-container': '#93000A',
        'dark-on-error-container': '#FFDAD6',
        'dark-background': '#131412',
        'dark-on-background': '#E4E2DE',
        'dark-surface': '#131412',
        'dark-surface-container-lowest': '#0E0E0C',
        'dark-surface-container-low': '#1B1C1A',
        'dark-surface-container': '#1F201E',
        'dark-surface-container-high': '#2A2A28',
        'dark-on-surface': '#E4E2DE',
        'dark-on-surface-variant': '#C2C8C1',
        'dark-outline': '#8C928C',
        'dark-outline-variant': '#424843'
      },
      borderRadius: {
        'sm': '6px',
        'DEFAULT': '12px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
        'full': '9999px'
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
        'section': '64px',
        'page-margin': '24px'
      },
      fontFamily: {
        'display': ['"Alegreya"', 'sans-serif'],
        'headline': ['"Alegreya"', 'sans-serif'],
        'title': ['"Recursive"', 'sans-serif'],
        'body': ['"Recursive"', 'sans-serif'],
        'label': ['"Recursive"', 'sans-serif'],
        'mono': ['"Source Code Pro"', 'monospace']
      },
      fontSize: {
        'display-lg': ['52px', { lineHeight: '58px', letterSpacing: '-0.5px', fontWeight: '700' }],
        'display-lg-mobile': ['32px', { lineHeight: '38px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'headline-lg': ['36px', { lineHeight: '44px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'headline-lg-mobile': ['28px', { lineHeight: '34px', letterSpacing: '-0.2px', fontWeight: '700' }],
        'headline-md': ['26px', { lineHeight: '32px', letterSpacing: '0px', fontWeight: '600' }],
        'title-lg': ['20px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '600' }],
        'title-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '600' }],
        'body-lg': ['17px', { lineHeight: '27px', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['15px', { lineHeight: '23px', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0.1px', fontWeight: '600' }],
        'label-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '600' }],
        'mono-md': ['13px', { lineHeight: '18px', letterSpacing: '0px', fontWeight: '500' }]
      },
      transitionDuration: {
        'state-change': '150ms',
        'surface-enter': '300ms',
        'hero-crossfade': '800ms'
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'hero-crossfade': '0ms'
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'hero-crossfade': 'ease-in-out'
      }
    }
  },
  plugins: []
};
