# PIForm Architecture

A comprehensive React-based form engine for multi-section personal information forms with role-based access and status management.

## Overview

The PIForm architecture provides a complete solution for building complex, multi-step forms with the following key features:

- **Role-based Access**: Support for candidate and HR roles
- **Mode-based Functionality**: Fill, View, and Review modes
- **Status Management**: Track form completion, approval, and rejection states
- **Responsive Design**: Mobile-friendly with collapsible sidebar
- **Form Validation**: Built-in validation with error handling
- **Progress Tracking**: Visual progress indicators and navigation

## Architecture Components

### 1. PIFormRenderer (Main Component)
The central state manager that orchestrates all other components.

**Props:**
- `sectionsData`: Array of section objects
- `role`: "candidate" or "hr"
- `mode`: "fill", "view", or "review"
- `initialStatusMap`: Initial form statuses
- `onFormSubmit`: Callback for form submission
- `onFormSkip`: Callback for form skipping
- `onFormApprove`: Callback for form approval
- `onFormReject`: Callback for form rejection

**State Management:**
- Current section index
- Current subform UID
- Status map for all forms
- Mode and role management
- Sidebar visibility

### 2. Navbar
Top navigation bar with mode toggles and responsive sidebar control.

**Features:**
- Role-based mode toggles
- Mobile sidebar toggle
- Responsive design

**Modes by Role:**
- **Candidate**: Fill ↔ View
- **HR**: View ↔ Review

### 3. Sidebar
Left sidebar showing sections and subforms with status indicators.

**Features:**
- Section navigation
- Subform navigation
- Status badges (pending, completed, skipped, approved, rejected)
- Role-based filtering
- Responsive collapse

### 4. Section
Main content area displaying forms for the current section.

**Features:**
- Form filtering based on role and mode
- Enable/disable edit functionality
- Section navigation
- Status display
- Progress indicators

**Form Filtering Logic:**
- **Candidate Fill/Update**: Show only pending forms
- **Candidate View**: Show all forms (read-only)
- **HR View/Review**: Show all forms

### 5. FormWrapper
Individual form container with validation and submission handling.

**Features:**
- Dynamic form loading
- Form validation
- Status management
- Error handling
- Toast notifications

### 6. ActionButtons
Role and mode-specific action buttons.

**Button Types:**
- **Candidate Fill/Update**: Submit, Skip (if optional)
- **HR Review**: Approve, Reject
- **View Mode**: Status display

## Data Structure

### Section Object
```javascript
{
  "sectionUID": "unique-section-id",
  "sectionName": "SectionName",
  "title": "Display Title",
  "description": "Section description",
  "sequence": 1,
  "subForms": [/* array of subform objects */]
}
```

### SubForm Object
```javascript
{
  "formUID": "unique-form-id",
  "sequence": 1,
  "formName": "ComponentName",
  "title": "Display Title",
  "description": "Form description",
  "isOptional": false,
  "isDocRequired": true,
  "allowedDocTypes": ".pdf,.png,.jpeg,.jpg",
  "maxDocCount": 1,
  "maxDocSizeInKB": 5000
}
```

### Status Map
```javascript
{
  "sectionUID": {
    "formUID": "completed|skipped|pending|approved|rejected"
  }
}
```

## Usage Examples

### Basic Candidate Form
```javascript
import PIFormRenderer from './components/PIForm/CandidatePIFormRenderer';

function MyForm() {
  const handleFormSubmit = (sectionUID, formUID, values) => {
    // Save form data
    console.log('Form submitted:', { sectionUID, formUID, values });
  };

  const handleFormSkip = (sectionUID, formUID) => {
    // Handle skip
    console.log('Form skipped:', { sectionUID, formUID });
  };

  return (
    <PIFormRenderer
      sectionsData={sectionsData}
      role="candidate"
      mode="fill"
      onFormSubmit={handleFormSubmit}
      onFormSkip={handleFormSkip}
    />
  );
}
```

### HR Review Mode
```javascript
function HRReview() {
  const handleFormApprove = (sectionUID, formUID) => {
    // Approve form
    console.log('Form approved:', { sectionUID, formUID });
  };

  const handleFormReject = (sectionUID, formUID, reason) => {
    // Reject form
    console.log('Form rejected:', { sectionUID, formUID, reason });
  };

  return (
    <PIFormRenderer
      sectionsData={sectionsData}
      role="hr"
      mode="review"
      initialStatusMap={statusMap}
      onFormApprove={handleFormApprove}
      onFormReject={handleFormReject}
    />
  );
}
```

### With URL Parameters
```javascript
import { useSearchParams } from 'react-router-dom';

function DynamicForm() {
  const [searchParams] = useSearchParams();
  const role = searchParams.get('role') || 'candidate';
  const mode = searchParams.get('mode') || 'fill';

  return (
    <PIFormRenderer
      sectionsData={sectionsData}
      role={role}
      mode={mode}
      onFormSubmit={handleFormSubmit}
      onFormSkip={handleFormSkip}
    />
  );
}
```

## Role and Mode Matrix

| Role | Mode | Description | Actions Available |
|------|------|-------------|-------------------|
| Candidate | Fill | Initial form completion | Submit, Skip (optional) |
| Candidate | View | Review completed forms | Enable Edit |
| Candidate | Update | Edit existing forms | Submit, Skip (optional) |
| HR | View | View all forms | None |
| HR | Review | Review and approve/reject | Approve, Reject |

## Status Flow

1. **Pending**: Initial state for all forms
2. **Completed**: Form submitted successfully
3. **Skipped**: Form marked as skipped (optional forms only)
4. **Approved**: Form approved by HR
5. **Rejected**: Form rejected by HR

## Responsive Design

- **Desktop**: Full sidebar visible
- **Tablet**: Collapsible sidebar with toggle
- **Mobile**: Overlay sidebar with backdrop

## Styling

The architecture uses TailwindCSS for styling with:
- Consistent color scheme
- Responsive breakpoints
- Hover and focus states
- Loading states
- Error states

## Extension Points

The architecture is designed for easy extension:

1. **New Form Types**: Add to componentMapper
2. **New Roles**: Extend role logic in components
3. **New Modes**: Add mode handling in ActionButtons
4. **New Statuses**: Extend status color mapping
5. **Custom Validation**: Extend validation schema builder

## Best Practices

1. **State Management**: Keep form state in PIFormRenderer
2. **Error Handling**: Use toast notifications for user feedback
3. **Validation**: Implement both client and server-side validation
4. **Accessibility**: Ensure proper ARIA labels and keyboard navigation
5. **Performance**: Use React.memo for expensive components
6. **Testing**: Test all role/mode combinations

## Dependencies

- React 18+
- Formik (form management)
- Yup (validation)
- PrimeReact (UI components)
- TailwindCSS (styling)
- React Router (navigation)

## File Structure

```
src/components/PIForm/
├── CandidatePIFormRenderer.js  # Main component
├── Navbar.js                   # Top navigation
├── Sidebar.js                  # Left sidebar
├── Section.js                  # Section display
├── FormWrapper.js              # Form container
├── ActionButtons.js            # Action buttons
└── README.md                   # This file
```