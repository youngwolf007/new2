# HRMS FrontEnd

## Build Commands

### Build for Test Environment

To build the React app for the test environment:

```powershell
npm run build -- --env=test
```

This command will:
- Load `.env.test` file
- Copy `config/web.test.config` to `public/web.config`
- Build with `NODE_ENV=test`
- Output to the `build/` directory

### Available Environments

- `dev` - Development
- `qa` - QA
- `test` - Test
- `production` - Production

### Usage

```powershell
# Build for development
npm run build -- --env=dev

# Build for QA
npm run build -- --env=qa

# Build for test
npm run build -- --env=test

# Build for production
npm run build -- --env=production
```
