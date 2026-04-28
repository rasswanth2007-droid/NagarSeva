# NagarSeva — NGO & Public Welfare Portal

A comprehensive web-based platform for coordinating NGO activities, tracking public welfare projects, and facilitating community engagement in urban development and problem resolution.

## 🌟 Overview

NagarSeva is a single-page application that serves as a centralized hub for:
- **Administrators** to oversee all NGO operations and welfare activities
- **NGOs** to register, log problems, manage teams, and track progress
- **Public users** to track local issues, provide feedback, and monitor NGO activities

## 🚀 Features

### Multi-Role Access System
- **Admin Dashboard**: Complete system oversight with statistics, problem rankings, and budget tracking
- **NGO Portal**: Problem logging, team management, zone-based coordination, and progress tracking
- **Public Interface**: Issue tracking, feedback system, and localized map views

### Core Functionality
- **Problem Management**: Severity-based ranking (Critical, High, Medium, Low) with automatic merging of duplicate reports
- **Interactive Maps**: Real-time visualization of NGO locations, problem areas, and impact zones using Leaflet.js
- **Progress Tracking**: Visual progress bars and timeline views for all welfare projects
- **Public Feedback**: Rating and remark system for community engagement
- **Zone-Based Organization**: Geographic segmentation for efficient resource allocation

### Technical Highlights
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Modern UI**: Clean, professional interface with custom CSS variables and semantic color coding
- **Interactive Elements**: Dynamic content rendering, form validation, and smooth transitions
- **Data Visualization**: Progress bars, status badges, and ranking indicators

## 🛠️ Technology Stack

### Frontend
- **HTML5**: Semantic markup with accessibility considerations
- **CSS3**: Modern styling with CSS Grid, Flexbox, and custom properties
- **JavaScript (ES6+)**: Vanilla JavaScript with modular functions and event handling
- **Leaflet.js**: Interactive mapping with custom markers and layer controls
- **Google Fonts**: Playfair Display (headings) and DM Sans (body text)

### Backend & Database
- **Firebase**: Cloud-based backend services including:
  - **Firestore**: NoSQL database for real-time data synchronization
  - **Firebase Authentication**: Secure user authentication and authorization
  - **Firebase Storage**: Cloud storage for files and media
  - **Firebase Analytics**: User behavior and application analytics

### Build Tools
- **Webpack**: Module bundler for production optimization
- **Webpack Dev Server**: Hot-reloading development environment
- **Babel**: JavaScript transpilation for browser compatibility

### External Dependencies
- **CartoDB Positron**: Clean tile layer for map visualization
- **Font Awesome Icons**: Emoji-based icon system for UI elements

## 📁 Project Structure

```
NagarSeva/
├── src/
│   ├── index.html      # HTML template
│   ├── main.js         # Main application logic with Firebase integration
│   ├── styles.css      # Application styles
│   └── firebase-config.js  # Firebase configuration and initialization
├── dist/               # Production build output
├── webpack.config.js   # Webpack build configuration
├── package.json        # Node.js dependencies and scripts
├── README.md           # Project documentation
└── index.html          # Legacy standalone HTML file
```

## 🎯 Key Components

### Data Models
- **NGOs**: Registration details, zones, staff, budget, and completion metrics
- **Problems**: Severity ranking, status tracking, cost estimates, and NGO assignments
- **Public Users**: Contact information and feedback history

### Map Features
- **Custom Markers**: NGO locations (circles) and problem areas (diamonds)
- **Impact Zones**: Radius circles showing affected areas
- **Layer Controls**: Toggle between NGOs, problems, critical issues, and zones
- **Interactive Popups**: Detailed information on click

### UI Components
- **Dashboard Cards**: Statistics and summary information
- **Problem Cards**: Ranked issues with progress tracking
- **Navigation System**: Role-based sidebar navigation
- **Form Elements**: Problem logging and feedback submission

## 🌍 Geographic Coverage

Currently configured for **Coimbatore, Tamil Nadu** with the following zones:
- **Zone A**: Gandhipuram, Singanallur
- **Zone B**: RS Puram
- **Zone C**: Saibaba Colony
- **Zone D**: Peelamedu

## 🔧 Configuration

### Map Coordinates
- **Center**: [11.0168, 76.9558] (Coimbatore city center)
- **Default Zoom**: 13
- **Max Zoom**: 19

### Color Scheme
- **Primary Green**: #1D9E75 (NGO activities, positive actions)
- **Critical Red**: #A32D2D (Urgent issues)
- **High Amber**: #BA7517 (Important problems)
- **Medium Blue**: #185FA5 (Standard issues)
- **Neutral Gray**: #5F5E5A (UI elements)

## 📊 Sample Data

The application includes realistic sample data for:
- **5 NGOs** with varying capacities and specializations
- **12 Problems** across different severity levels and zones
- **847 Public Users** with engagement tracking
- **₹46L** Total estimated budget across all projects

## 🚀 Getting Started

### Prerequisites
- Modern web browser with JavaScript enabled
- Internet connection for map tiles and font loading
- Node.js and npm (for development)

### Installation

#### Development Mode (Recommended)
1. Clone or download the project files
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm start
   ```
4. Open your browser to `http://localhost:3000`

#### Production Build
1. Build the project:
   ```bash
   npm run build
   ```
2. Deploy the `dist` folder to your web server

#### Direct HTML (Legacy)
1. Open `index.html` directly in a web browser
2. Note: Firebase features will not be available in this mode

### Usage
1. **Admin Access**: Use credentials `admin/admin123` for full system access
2. **NGO Login**: Register with government-authorized NGOs or sign in with existing credentials
3. **Public Access**: Simple email/mobile login for community members

## 🎨 Design Principles

- **Accessibility**: Semantic HTML, ARIA considerations, keyboard navigation
- **Performance**: Optimized CSS, efficient JavaScript, minimal external dependencies
- **Usability**: Intuitive navigation, clear visual hierarchy, responsive interactions
- **Scalability**: Modular code structure, reusable components, data-driven rendering

## 🔮 Future Enhancements

- **Backend Integration**: Database connectivity for persistent data storage
- **Authentication System**: Secure user management with role-based permissions
- **Real-time Updates**: WebSocket integration for live progress tracking
- **Mobile App**: Native applications for enhanced field operations
- **Analytics Dashboard**: Advanced reporting and insights generation
- **Multi-city Support**: Scalable architecture for geographic expansion

## 📞 Contact & Support

This is a demonstration project showcasing modern web development capabilities for public welfare applications. For inquiries about implementation or customization, please refer to the project documentation or contact the development team.

## 📄 License

This project is provided as a reference implementation for NGO and public welfare portal development. Please ensure compliance with local regulations and data protection requirements when deploying in production environments.

---

**NagarSeva** — Empowering communities through coordinated welfare efforts and transparent governance.
