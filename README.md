# 📊 Correspondence Analysis (AFC) - Interactive Implementation

A comprehensive, from-scratch implementation of **Analyse Factorielle des Correspondances (AFC)** / Correspondence Analysis in React, with interactive visualizations and educational features.

## 🎯 Overview

This project provides a complete implementation of Correspondence Analysis without relying on external statistical libraries (like `prince`). It demonstrates the mathematical foundations of AFC while providing an intuitive interface for exploring categorical data relationships.

### What is AFC?

Correspondence Analysis is a multivariate statistical technique for visualizing associations between categorical variables. It transforms a contingency table into a geometric representation, making it easy to identify patterns and relationships that aren't obvious in raw data.

## ✨ Features

- **Complete AFC Implementation**: Full algorithm including SVD decomposition, chi-square distances, and inertia calculations
- **Interactive Visualization**: 4 different views to explore your data
- **Sample Data Included**: Age Groups vs Shopping Preferences example
- **Educational Focus**: Clear display of all intermediate calculations
- **No External Statistical Libraries**: Pure implementation for learning purposes
- **Responsive Design**: Works on desktop and mobile devices

## 📦 Installation

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Quick Start

```bash
# Clone or create new project
npx create-react-app afc-analysis
cd afc-analysis

# Install dependencies
npm install recharts

# Copy the AFC component code to src/App.js

# Run the application
npm start
```

The app will open at `http://localhost:3000`

## 🚀 Usage

### Running the Application

```bash
npm start          # Start development server
npm run build      # Build for production
npm test           # Run tests
```

### Exploring the Interface

The application provides 4 interactive tabs:

#### 1. **Table Tab**
- View the original contingency table
- Compare observed vs expected frequencies under independence
- See row and column totals

#### 2. **Stats Tab**
- Chi-square statistic and total inertia
- Complete row and column coordinates
- Mass (weight) of each category

#### 3. **Biplot Tab**
- Interactive factorial map
- Visual representation of associations
- Color-coded categories (rows in blue, columns in green)
- Hover for detailed information

#### 4. **Inertia Tab**
- Explained variance by each axis
- Eigenvalues
- Cumulative inertia percentages

## 📊 Sample Data

The included example analyzes the relationship between:

**Age Groups** (Rows):
- Young
- Adult  
- Senior

**Shopping Preferences** (Columns):
- Online
- In-store
- Phone

### Contingency Table

|        | Online | In-store | Phone | Total |
|--------|--------|----------|-------|-------|
| Young  | 15     | 45       | 10    | 70    |
| Adult  | 30     | 30       | 20    | 80    |
| Senior | 10     | 20       | 50    | 80    |
| Total  | 55     | 95       | 80    | 230   |

## 🔧 Customizing with Your Own Data

To use your own data, modify the `contingencyTable`, `rowLabels`, and `colLabels` in the component:

```javascript
// Replace these lines in the component
const contingencyTable = [
  [15, 45, 10],  // Your row 1 data
  [30, 30, 20],  // Your row 2 data
  [10, 20, 50],  // Your row 3 data
];

const rowLabels = ['Category1', 'Category2', 'Category3'];
const colLabels = ['OptionA', 'OptionB', 'OptionC'];
```

## 📐 Mathematical Foundation

### Key Concepts Implemented

1. **Correspondence Matrix (P)**
   ```
   P[i,j] = n[i,j] / n
   ```

2. **Chi-Square Distance**
   ```
   d²(i,k) = Σⱼ (1/cⱼ)(pᵢⱼ - pₖⱼ)²
   ```

3. **Total Inertia**
   ```
   Inertia = χ² / n
   ```

4. **Singular Value Decomposition**
   - Eigenvalues represent explained inertia
   - Eigenvectors provide coordinates for visualization

5. **Row/Column Coordinates**
   - Principal coordinates for factorial map
   - Weighted by mass (marginal frequencies)

## 📈 Interpreting Results

### Reading the Biplot

- **Proximity**: Categories close together have similar profiles
- **Distance from origin**: Indicates deviation from average behavior
- **Row-Column associations**: Rows near columns suggest strong association
- **Opposite sides**: Contrasting or complementary behaviors

### Example Interpretation

From the sample data:
- **Young** appears near **Online** → Young people prefer online shopping
- **Senior** appears near **Phone** → Seniors prefer phone orders
- **Adult** near origin → Adults show balanced behavior across all methods

## 🛠️ Technical Details

### Technologies Used

- **React 18**: Modern React with hooks
- **Recharts**: Interactive data visualization
- **Pure JavaScript**: No external statistical libraries

### Algorithm Components

1. **Data Preprocessing**
   - Calculate marginal totals
   - Compute correspondence matrix
   - Calculate expected frequencies

2. **Statistical Analysis**
   - Chi-square test for independence
   - Standardized residuals
   - SVD decomposition (power iteration method)

3. **Coordinate Calculation**
   - Principal coordinates for rows
   - Principal coordinates for columns
   - Weighted by masses

4. **Visualization**
   - Factorial map (biplot)
   - Scree plot (explained inertia)
   - Summary tables

## 📚 Educational Resources

### Understanding AFC

- AFC is the categorical analog of PCA (Principal Component Analysis)
- Uses chi-square distance instead of Euclidean distance
- Particularly useful for survey data and cross-tabulations
- Related methods: MCA (Multiple Correspondence Analysis), CCA (Canonical Correspondence Analysis)

### Key References

- Benzécri, J.P. (1973). L'Analyse des Données
- Greenacre, M. (2007). Correspondence Analysis in Practice
- Le Roux, B. & Rouanet, H. (2010). Multiple Correspondence Analysis

## 🤝 Contributing

Contributions are welcome! Areas for improvement:

- [ ] Add support for supplementary rows/columns
- [ ] Implement Multiple Correspondence Analysis (MCA)
- [ ] Add data import (CSV/Excel)
- [ ] Enhanced statistical tests
- [ ] Export results to PDF/PNG
- [ ] More example datasets

## 📝 License

This project is open source and available under the MIT License.

## 🐛 Known Limitations

- SVD implementation uses simplified power iteration (not production-grade)
- Limited to 2D visualization (first two axes)
- No handling of very sparse or very dense matrices
- No automatic detection of outliers or influential points

## 💡 Tips

1. **Data Requirements**: Works best with at least 3×3 contingency tables
2. **Sample Size**: Larger samples give more stable results
3. **Rare Categories**: Very rare categories may distort the visualization
4. **Interpretation**: Always check the explained inertia percentages

## 🔗 Related Projects

- **PCA Implementation**: Principal Component Analysis
- **MCA Tools**: Multiple Correspondence Analysis
- **Clustering Visualization**: K-means, hierarchical clustering

## 📧 Contact

For questions, suggestions, or feedback:
- Open an issue on GitHub
- Submit a pull request
- Contact: [8.chems@gmail.com]

---

**Made with ❤️ for data visualization and statistical learning**

*Last updated: January 2026*