import React, { useState, useEffect } from 'react';
import { BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import './App.css';

const CorrespondenceAnalysis = () => {
  const [results, setResults] = useState(null);
  const [activeTab, setActiveTab] = useState('table');

  // Sample contingency table: Age groups vs Shopping preference
  const contingencyTable = [
    [15, 45, 10],  // Young: Online, In-store, Phone
    [30, 30, 20],  // Adult
    [10, 20, 50],  // Senior
  ];
  
  const rowLabels = ['Young', 'Adult', 'Senior'];
  const colLabels = ['Online', 'In-store', 'Phone'];

  useEffect(() => {
    performAFC();
  }, []);

  const performAFC = () => {
    const n = contingencyTable.length;
    const m = contingencyTable[0].length;
    
    // Calculate totals
    const grandTotal = contingencyTable.flat().reduce((a, b) => a + b, 0);
    const rowTotals = contingencyTable.map(row => row.reduce((a, b) => a + b, 0));
    const colTotals = contingencyTable[0].map((_, j) => 
      contingencyTable.reduce((sum, row) => sum + row[j], 0)
    );

    // Calculate correspondence matrix (P)
    const P = contingencyTable.map(row => 
      row.map(val => val / grandTotal)
    );

    // Row and column masses
    const rowMasses = rowTotals.map(t => t / grandTotal);
    const colMasses = colTotals.map(t => t / grandTotal);

    // Calculate expected frequencies under independence
    const expected = rowTotals.map((rt, i) => 
      colTotals.map((ct, j) => (rt * ct) / grandTotal)
    );

    // Calculate chi-square statistic
    let chiSquare = 0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < m; j++) {
        const obs = contingencyTable[i][j];
        const exp = expected[i][j];
        chiSquare += Math.pow(obs - exp, 2) / exp;
      }
    }

    const totalInertia = chiSquare / grandTotal;

    // Calculate residuals matrix (standardized)
    const residuals = [];
    for (let i = 0; i < n; i++) {
      const row = [];
      for (let j = 0; j < m; j++) {
        const res = (P[i][j] - rowMasses[i] * colMasses[j]) / 
                    Math.sqrt(rowMasses[i] * colMasses[j]);
        row.push(res);
      }
      residuals.push(row);
    }

    // Perform SVD on residuals matrix
    const svdResult = simpleSVD(residuals);
    
    // Calculate row coordinates (principal coordinates)
    const rowCoords = [];
    for (let i = 0; i < n; i++) {
      const coords = [];
      for (let k = 0; k < Math.min(2, svdResult.values.length); k++) {
        let sum = 0;
        for (let j = 0; j < m; j++) {
          sum += residuals[i][j] * svdResult.V[j][k];
        }
        coords.push(sum / Math.sqrt(rowMasses[i]));
      }
      rowCoords.push(coords);
    }

    // Calculate column coordinates
    const colCoords = [];
    for (let j = 0; j < m; j++) {
      const coords = [];
      for (let k = 0; k < Math.min(2, svdResult.values.length); k++) {
        let sum = 0;
        for (let i = 0; i < n; i++) {
          sum += residuals[i][j] * svdResult.U[i][k];
        }
        coords.push(sum / Math.sqrt(colMasses[j]));
      }
      colCoords.push(coords);
    }

    // Calculate explained inertia
    const eigenvalues = svdResult.values.map(v => v * v);
    const explainedInertia = eigenvalues.map(ev => (ev / totalInertia) * 100);

    setResults({
      contingencyTable,
      rowLabels,
      colLabels,
      rowTotals,
      colTotals,
      grandTotal,
      expected,
      chiSquare,
      totalInertia,
      eigenvalues: eigenvalues.slice(0, 2),
      explainedInertia: explainedInertia.slice(0, 2),
      rowCoords,
      colCoords,
      rowMasses,
      colMasses
    });
  };

  // Simplified SVD using power iteration (for educational purposes)
  const simpleSVD = (matrix) => {
    const n = matrix.length;
    const m = matrix[0].length;
    const numComponents = Math.min(n, m, 2);
    
    // Compute A^T * A
    const AtA = [];
    for (let i = 0; i < m; i++) {
      const row = [];
      for (let j = 0; j < m; j++) {
        let sum = 0;
        for (let k = 0; k < n; k++) {
          sum += matrix[k][i] * matrix[k][j];
        }
        row.push(sum);
      }
      AtA.push(row);
    }

    const values = [];
    const V = Array(m).fill(0).map(() => []);
    const U = Array(n).fill(0).map(() => []);

    for (let comp = 0; comp < numComponents; comp++) {
      // Power iteration for eigenvalue/eigenvector
      let v = Array(m).fill(0).map(() => Math.random() - 0.5);
      
      for (let iter = 0; iter < 100; iter++) {
        // Multiply by AtA
        const newV = Array(m).fill(0);
        for (let i = 0; i < m; i++) {
          for (let j = 0; j < m; j++) {
            newV[i] += AtA[i][j] * v[j];
          }
        }
        
        // Normalize
        const norm = Math.sqrt(newV.reduce((sum, val) => sum + val * val, 0));
        v = newV.map(val => val / norm);
      }
      
      // Store eigenvector
      for (let i = 0; i < m; i++) {
        V[i][comp] = v[i];
      }
      
      // Calculate singular value
      let sv = 0;
      for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let j = 0; j < m; j++) {
          sum += matrix[i][j] * v[j];
        }
        sv += sum * sum;
      }
      sv = Math.sqrt(sv);
      values.push(sv);
      
      // Calculate left singular vector
      for (let i = 0; i < n; i++) {
        let sum = 0;
        for (let j = 0; j < m; j++) {
          sum += matrix[i][j] * v[j];
        }
        U[i][comp] = sv > 0 ? sum / sv : 0;
      }
      
      // Deflate matrix
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < m; j++) {
          matrix[i][j] -= U[i][comp] * sv * V[j][comp];
        }
      }
    }

    return { values, U, V };
  };

  if (!results) return <div className="loading">Calculating...</div>;

  const scatterData = [
    ...results.rowCoords.map((coords, i) => ({
      x: coords[0],
      y: coords[1] || 0,
      label: results.rowLabels[i],
      type: 'row'
    })),
    ...results.colCoords.map((coords, i) => ({
      x: coords[0],
      y: coords[1] || 0,
      label: results.colLabels[i],
      type: 'col'
    }))
  ];

  const inertiaData = results.explainedInertia.map((val, i) => ({
    axis: `Axis ${i + 1}`,
    percentage: val
  }));

  return (
    <div className="app-container">
      <div className="card">
        <h1 className="title">
          Correspondence Analysis (AFC)
        </h1>
        <p className="subtitle">
          Age Groups vs Shopping Preferences
        </p>
        
        <div className="tab-container">
          {['table', 'stats', 'biplot', 'inertia'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`tab-button ${activeTab === tab ? 'active' : ''}`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {activeTab === 'table' && (
          <div>
            <div className="section">
              <h3 className="section-title">Contingency Table</h3>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Age Group</th>
                      {results.colLabels.map(label => (
                        <th key={label}>{label}</th>
                      ))}
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.contingencyTable.map((row, i) => (
                      <tr key={i}>
                        <td className="row-header">
                          {results.rowLabels[i]}
                        </td>
                        {row.map((val, j) => (
                          <td key={j}>{val}</td>
                        ))}
                        <td className="total-cell">
                          {results.rowTotals[i]}
                        </td>
                      </tr>
                    ))}
                    <tr className="total-row">
                      <td>Total</td>
                      {results.colTotals.map((val, j) => (
                        <td key={j}>{val}</td>
                      ))}
                      <td>{results.grandTotal}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="section">
              <h3 className="section-title">Expected Frequencies (Independence)</h3>
              <div className="table-container">
                <table>
                  <thead>
                    <tr className="green-header">
                      <th>Age Group</th>
                      {results.colLabels.map(label => (
                        <th key={label}>{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results.expected.map((row, i) => (
                      <tr key={i}>
                        <td className="green-row-header">
                          {results.rowLabels[i]}
                        </td>
                        {row.map((val, j) => (
                          <td key={j}>{val.toFixed(2)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'stats' && (
          <div>
            <div className="stats-grid">
              <div className="stat-card blue">
                <h3 className="stat-title">Chi-Square Statistic</h3>
                <p className="stat-value blue">
                  {results.chiSquare.toFixed(4)}
                </p>
              </div>
              <div className="stat-card green">
                <h3 className="stat-title">Total Inertia</h3>
                <p className="stat-value green">
                  {results.totalInertia.toFixed(4)}
                </p>
              </div>
            </div>

            <div className="section">
              <h3 className="section-title">Row Coordinates</h3>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Axis 1</th>
                      <th>Axis 2</th>
                      <th>Mass</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.rowCoords.map((coords, i) => (
                      <tr key={i}>
                        <td className="row-header">
                          {results.rowLabels[i]}
                        </td>
                        <td>{coords[0].toFixed(4)}</td>
                        <td>{(coords[1] || 0).toFixed(4)}</td>
                        <td>{results.rowMasses[i].toFixed(4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="section">
              <h3 className="section-title">Column Coordinates</h3>
              <div className="table-container">
                <table>
                  <thead>
                    <tr className="green-header">
                      <th>Category</th>
                      <th>Axis 1</th>
                      <th>Axis 2</th>
                      <th>Mass</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.colCoords.map((coords, i) => (
                      <tr key={i}>
                        <td className="green-row-header">
                          {results.colLabels[i]}
                        </td>
                        <td>{coords[0].toFixed(4)}</td>
                        <td>{(coords[1] || 0).toFixed(4)}</td>
                        <td>{results.colMasses[i].toFixed(4)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'biplot' && (
          <div>
            <h3 className="section-title">Factorial Map (Biplot)</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 60, left: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    type="number" 
                    dataKey="x" 
                    name="Axis 1"
                    label={{ value: `Axis 1 (${results.explainedInertia[0].toFixed(1)}%)`, position: 'bottom' }}
                    domain={['auto', 'auto']}
                  />
                  <YAxis 
                    type="number" 
                    dataKey="y" 
                    name="Axis 2"
                    label={{ value: `Axis 2 (${results.explainedInertia[1].toFixed(1)}%)`, angle: -90, position: 'left' }}
                    domain={['auto', 'auto']}
                  />
                  <Tooltip 
                    content={({ payload }) => {
                      if (payload && payload.length > 0) {
                        const data = payload[0].payload;
                        return (
                          <div style={{
                            backgroundColor: 'white',
                            padding: '12px',
                            border: '1px solid #d1d5db',
                            borderRadius: '4px',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                          }}>
                            <p style={{ fontWeight: 600, marginBottom: '4px' }}>{data.label}</p>
                            <p style={{ fontSize: '0.875rem' }}>Type: {data.type === 'row' ? 'Row' : 'Column'}</p>
                            <p style={{ fontSize: '0.875rem' }}>Axis 1: {data.x.toFixed(3)}</p>
                            <p style={{ fontSize: '0.875rem' }}>Axis 2: {data.y.toFixed(3)}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Legend />
                  <Scatter 
                    name="Rows (Age Groups)" 
                    data={scatterData.filter(d => d.type === 'row')}
                    fill="#3B82F6"
                    shape="circle"
                    label={{ fill: '#1E40AF', fontSize: 12 }}
                  />
                  <Scatter 
                    name="Columns (Shopping)" 
                    data={scatterData.filter(d => d.type === 'col')}
                    fill="#10B981"
                    shape="triangle"
                    label={{ fill: '#065F46', fontSize: 12 }}
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            
            <div className="interpretation-box">
              <h4 className="interpretation-title">Interpretation Guide:</h4>
              <ul className="interpretation-list">
                <li>• <span style={{ color: '#2563eb', fontWeight: 500 }}>Blue circles</span>: Age groups (rows)</li>
                <li>• <span style={{ color: '#059669', fontWeight: 500 }}>Green triangles</span>: Shopping methods (columns)</li>
                <li>• Categories close together have similar profiles</li>
                <li>• Distance from origin indicates deviation from average</li>
                <li>• Row-column proximity suggests association</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'inertia' && (
          <div>
            <h3 className="section-title">Explained Inertia</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={inertiaData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="axis" />
                  <YAxis label={{ value: 'Explained Inertia (%)', angle: -90, position: 'insideLeft' }} />
                  <Tooltip />
                  <Bar dataKey="percentage" fill="#3B82F6" label={{ position: 'top' }} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="stats-grid" style={{ marginTop: '1.5rem' }}>
              <div className="stat-card purple">
                <h4 className="stat-title">Eigenvalues</h4>
                {results.eigenvalues.map((val, i) => (
                  <p key={i}>Axis {i + 1}: {val.toFixed(4)}</p>
                ))}
              </div>
              <div className="stat-card orange">
                <h4 className="stat-title">Cumulative Inertia</h4>
                {results.explainedInertia.map((val, i) => {
                  const cumulative = results.explainedInertia
                    .slice(0, i + 1)
                    .reduce((a, b) => a + b, 0);
                  return (
                    <p key={i}>Axis 1-{i + 1}: {cumulative.toFixed(2)}%</p>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CorrespondenceAnalysis;