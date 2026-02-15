# Contributing to PredictPro

Thank you for your interest in contributing!

## Development Setup

1. Clone the repository
```bash
git clone https://github.com/your-username/predictpro.git
cd predictpro
./setup.sh
```

2. Create a feature branch
```bash
git checkout -b feature/your-feature-name
```

3. Make your changes and commit
```bash
git commit -m "feat: description of changes"
```

4. Push and create a pull request
```bash
git push origin feature/your-feature-name
```

## Code Standards

- Use ESLint for JS/React
- Use Prettier for formatting
- Write meaningful commit messages
- Add tests for new features

## Commit Message Format

```
type: subject

body

footer
```

Types:
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `style:` Formatting
- `refactor:` Code restructuring
- `test:` Tests
- `chore:` Dependencies, config

## Running Tests

```bash
cd frontend
npm run test

cd backend
npm run test
```

## Reporting Issues

1. Check existing issues
2. Provide reproducible steps
3. Include screenshots if UI-related
4. Specify environment details

## Feature Requests

1. Describe use case
2. Explain expected behavior
3. Provide examples

## License

All contributions are under MIT License.
