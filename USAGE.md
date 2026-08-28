# Usage

## 1. Start the Application

From the project root, run:

```bash
npm run dev
```

Open your browser and navigate to `http://localhost:4321` (or the custom port you configured).

## 2. Dashboard – `/`

View a list of all surveys. Click on a survey to access its actions (edit, results, share, take).

## 3. Create Survey – `/create`

Build a new survey by adding questions of various types. Use the form to customise question texts and options.

## 4. Edit Survey – `/edit?id=<id>`

Modify an existing survey. The edit page loads the survey data by its unique `id` parameter.

## 5. View Results – `/results?id=<id>`

See a graphical summary of all responses for a specific survey, rendered with Chart.js charts.

## 6. Share Survey – `/share?id=<id>`

Obtain a shareable link that can be sent to respondents. The link points to the survey-taking page.

## 7. Take Survey – `/survey?id=<id>`

Respondents use this page to fill out the survey with the given `id`.

## 8. REST API

The application exposes internal API endpoints. They can be accessed directly (`http://localhost:4321/api/...`) for programmatic use.

- **List all surveys**:
  ```bash
  curl http://localhost:4321/api/surveys
  ```

- **Get a single survey**:
  ```bash
  curl http://localhost:4321/api/surveys/<id>
  ```