/**
 * LAB SQL — Motor de base de datos en memoria + Editor
 * Compatible con lab.html y css/lab.css
 */

(function() {
    'use strict';

    // ========================================
    // DATOS DE EJEMPLO (Base de datos en memoria)
    // ========================================
    const SAMPLE_DB = {
        empleados: [
            { id: 1, nombre: 'Ana García', depto_id: 1, salario: 75000, fecha_ingreso: '2020-03-15' },
            { id: 2, nombre: 'Carlos López', depto_id: 2, salario: 62000, fecha_ingreso: '2021-07-22' },
            { id: 3, nombre: 'María Rodríguez', depto_id: 1, salario: 88000, fecha_ingreso: '2019-11-03' },
            { id: 4, nombre: 'Javier Martínez', depto_id: 3, salario: 55000, fecha_ingreso: '2022-01-10' },
            { id: 5, nombre: 'Laura Fernández', depto_id: 2, salario: 71000, fecha_ingreso: '2020-09-18' },
            { id: 6, nombre: 'Pedro Sánchez', depto_id: 1, salario: 67000, fecha_ingreso: '2021-04-25' },
            { id: 7, nombre: 'Sofía Torres', depto_id: 3, salario: 92000, fecha_ingreso: '2018-12-01' },
            { id: 8, nombre: 'Diego Ruiz', depto_id: 2, salario: 59000, fecha_ingreso: '2022-06-30' }
        ],
        departamentos: [
            { id: 1, nombre: 'Tecnología', presupuesto: 500000 },
            { id: 2, nombre: 'Marketing', presupuesto: 300000 },
            { id: 3, nombre: 'Recursos Humanos', presupuesto: 200000 }
        ],
        proyectos: [
            { id: 1, nombre: 'Migración Cloud', depto_id: 1, presupuesto: 150000, estado: 'activo' },
            { id: 2, nombre: 'Campaña Verano', depto_id: 2, presupuesto: 80000, estado: 'completado' },
            { id: 3, nombre: 'Nuevo ATS', depto_id: 3, presupuesto: 50000, estado: 'planificación' },
            { id: 4, nombre: 'Refactor API', depto_id: 1, presupuesto: 120000, estado: 'activo' }
        ]
    };

    // ========================================
    // EJEMPLOS PRECARGADOS
    // ========================================
    const EXAMPLES = {
        // DDL - Estructura
        'ddl-create-db': `-- CREATE DATABASE
CREATE DATABASE empresa;
USE empresa;`,

        'ddl-create-table': `-- CREATE TABLE empleados
CREATE TABLE empleados (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    depto_id INT,
    salario DECIMAL(10,2),
    fecha_ingreso DATE,
    FOREIGN KEY (depto_id) REFERENCES departamentos(id)
);`,

        'ddl-create-fk': `-- CREATE TABLE con FOREIGN KEY
CREATE TABLE proyectos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    depto_id INT,
    presupuesto DECIMAL(12,2),
    estado ENUM('planificación', 'activo', 'completado'),
    FOREIGN KEY (depto_id) REFERENCES departamentos(id)
);`,

        'ddl-alter': `-- ALTER TABLE
ALTER TABLE empleados 
ADD COLUMN email VARCHAR(150) UNIQUE;

ALTER TABLE empleados 
MODIFY COLUMN salario DECIMAL(12,2) NOT NULL DEFAULT 0;`,

        'ddl-drop': `-- DROP / TRUNCATE
DROP TABLE IF EXISTS temp_table;
TRUNCATE TABLE logs;`,

        // DML - Datos
        'dml-insert-single': `-- INSERT simple
INSERT INTO empleados (nombre, depto_id, salario, fecha_ingreso)
VALUES ('Nuevo Empleado', 1, 60000, '2024-01-15');`,

        'dml-insert-multi': `-- INSERT múltiple
INSERT INTO empleados (nombre, depto_id, salario, fecha_ingreso) VALUES
('Lucía Gómez', 1, 68000, '2023-02-01'),
('Andrés Morales', 2, 55000, '2023-03-10'),
('Paula Herrera', 3, 48000, '2023-04-05');`,

        'dml-update': `-- UPDATE
UPDATE empleados 
SET salario = salario * 1.10 
WHERE depto_id = 1;`,

        'dml-delete': `-- DELETE con WHERE
DELETE FROM empleados 
WHERE fecha_ingreso > '2023-01-01' 
  AND salario < 50000;`,

        // DQL - Consultas
        'dql-select-basic': `-- SELECT básico
SELECT id, nombre, salario 
FROM empleados;`,

        'dql-where': `-- WHERE + operadores
SELECT * 
FROM empleados 
WHERE salario > 60000 
  AND depto_id = 1;`,

        'dql-like': `-- LIKE patrones
SELECT * 
FROM empleados 
WHERE nombre LIKE '%García%' 
   OR nombre LIKE '%López%';`,

        'dql-order': `-- ORDER BY
SELECT nombre, salario, fecha_ingreso 
FROM empleados 
ORDER BY salario DESC, fecha_ingreso ASC;`,

        // Agregación
        'agg-group-count': `-- GROUP BY + COUNT
SELECT depto_id, COUNT(*) AS total_empleados 
FROM empleados 
GROUP BY depto_id;`,

        'agg-group-avg': `-- GROUP BY + AVG
SELECT depto_id, 
       AVG(salario) AS salario_promedio,
       MIN(salario) AS salario_min,
       MAX(salario) AS salario_max
FROM empleados 
GROUP BY depto_id;`,

        'agg-multi': `-- Múltiples funciones de agregación
SELECT 
    d.nombre AS departamento,
    COUNT(e.id) AS total_empleados,
    AVG(e.salario) AS salario_promedio,
    SUM(e.salario) AS masa_salarial
FROM empleados e
JOIN departamentos d ON e.depto_id = d.id
GROUP BY d.id, d.nombre
ORDER BY total_empleados DESC;`,

        // JOINS
        'join-inner': `-- INNER JOIN
SELECT e.nombre, e.salario, d.nombre AS departamento
FROM empleados e
INNER JOIN departamentos d ON e.depto_id = d.id;`,

        'join-left': `-- LEFT JOIN
SELECT d.nombre AS departamento, e.nombre AS empleado
FROM departamentos d
LEFT JOIN empleados e ON d.id = e.depto_id;`,

        'join-subquery': `-- Subconsulta
SELECT nombre, salario 
FROM empleados 
WHERE salario > (SELECT AVG(salario) FROM empleados);`,

        'join-complex': `-- JOIN + GROUP BY
SELECT d.nombre AS departamento,
       COUNT(e.id) AS empleados,
       AVG(e.salario) AS salario_promedio,
       p.nombre AS proyecto_principal
FROM departamentos d
LEFT JOIN empleados e ON d.id = e.depto_id
LEFT JOIN proyectos p ON d.id = p.depto_id AND p.estado = 'activo'
GROUP BY d.id, d.nombre, p.nombre;`
    };

    // ========================================
    // MOTOR SQL SIMPLE (para demos)
    // ========================================
    class SimpleSQLEngine {
        constructor() {
            this.tables = { ...SAMPLE_DB };
        }

        execute(sql) {
            const trimmed = sql.trim().replace(/;$/, '');
            const upper = trimmed.toUpperCase();

            try {
                if (upper.startsWith('SELECT')) {
                    return this.executeSelect(trimmed);
                } else if (upper.startsWith('INSERT')) {
                    return this.executeInsert(trimmed);
                } else if (upper.startsWith('UPDATE')) {
                    return this.executeUpdate(trimmed);
                } else if (upper.startsWith('DELETE')) {
                    return this.executeDelete(trimmed);
                } else if (upper.startsWith('CREATE TABLE')) {
                    return this.executeCreateTable(trimmed);
                } else if (upper.startsWith('DROP TABLE')) {
                    return this.executeDropTable(trimmed);
                } else if (upper.startsWith('TRUNCATE')) {
                    return this.executeTruncate(trimmed);
                } else if (upper.startsWith('ALTER TABLE')) {
                    return this.executeAlterTable(trimmed);
                } else if (upper.startsWith('CREATE DATABASE') || upper.startsWith('USE')) {
                    return { type: 'message', data: 'Comando DDL simulado: ' + trimmed };
                } else {
                    return { type: 'error', data: 'Tipo de consulta no soportado en esta demo' };
                }
            } catch (err) {
                return { type: 'error', data: err.message };
            }
        }

        // --- SELECT con soporte básico para JOIN, WHERE, GROUP BY, ORDER BY ---
        executeSelect(sql) {
            // Parser muy simple para SELECT
            const match = sql.match(/^SELECT\s+(.+?)\s+FROM\s+(\w+)(?:\s+(?:INNER|LEFT)\s+JOIN\s+(\w+)\s+ON\s+([\w.]+)\s*=\s*([\w.]+))?(?:\s+WHERE\s+(.+?))?(?:\s+GROUP\s+BY\s+(.+?))?(?:\s+ORDER\s+BY\s+(.+?))?(?:\s+LIMIT\s+(\d+))?$/i);
            
            if (!match) {
                // Fallback: consulta simple de una tabla
                return this.executeSimpleSelect(sql);
            }

            const [, selectCols, fromTable, joinTable, joinLeft, joinRight, whereClause, groupByClause, orderByClause, limitClause] = match;

            let rows = this.cloneTable(fromTable);
            
            // JOIN
            if (joinTable && this.tables[joinTable]) {
                rows = this.performJoin(rows, fromTable, joinTable, joinLeft, joinRight, sql.includes('LEFT JOIN'));
            }

            // WHERE
            if (whereClause) {
                rows = rows.filter(row => this.evalWhere(row, whereClause));
            }

            // GROUP BY
            let grouped = null;
            if (groupByClause) {
                grouped = this.groupBy(rows, groupByClause, selectCols);
                rows = grouped;
            }

            // SELECT columns
            rows = this.projectColumns(rows, selectCols, grouped);

            // ORDER BY
            if (orderByClause) {
                rows = this.orderBy(rows, orderByClause);
            }

            // LIMIT
            if (limitClause) {
                rows = rows.slice(0, parseInt(limitClause));
            }

            return { type: 'table', data: rows };
        }

        executeSimpleSelect(sql) {
            // SELECT * FROM tabla [WHERE ...] [ORDER BY ...] [LIMIT ...]
            const match = sql.match(/^SELECT\s+(.+?)\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+?))?(?:\s+ORDER\s+BY\s+(.+?))?(?:\s+LIMIT\s+(\d+))?$/i);
            if (!match) {
                throw new Error('Sintaxis SELECT no reconocida');
            }
            const [, selectCols, tableName, whereClause, orderByClause, limitClause] = match;

            if (!this.tables[tableName]) {
                throw new Error(`Tabla '${tableName}' no existe`);
            }

            let rows = this.cloneTable(tableName);

            if (whereClause) {
                rows = rows.filter(row => this.evalWhere(row, whereClause));
            }

            if (orderByClause) {
                rows = this.orderBy(rows, orderByClause);
            }

            rows = this.projectColumns(rows, selectCols);

            if (limitClause) {
                rows = rows.slice(0, parseInt(limitClause));
            }

            return { type: 'table', data: rows };
        }

        cloneTable(name) {
            return JSON.parse(JSON.stringify(this.tables[name] || []));
        }

        evalWhere(row, condition) {
            // Evaluador simple de condiciones WHERE
            // Soporta: col = val, col > val, col < val, col >= val, col <= val, col != val, col LIKE 'pat%', AND, OR
            const cond = condition.trim();
            
            // Manejar AND / OR (simple, no anidado)
            if (cond.includes(' AND ')) {
                return cond.split(' AND ').every(c => this.evalWhere(row, c.trim()));
            }
            if (cond.includes(' OR ')) {
                return cond.split(' OR ').some(c => this.evalWhere(row, c.trim()));
            }

            // Operadores
            const ops = ['>=', '<=', '!=', '<>', '>', '<', '=', 'LIKE'];
            for (const op of ops) {
                const idx = cond.indexOf(op);
                if (idx > 0) {
                    const left = cond.substring(0, idx).trim();
                    const right = cond.substring(idx + op.length).trim();
                    const val = row[left];
                    const compVal = this.parseValue(right);
                    
                    switch (op) {
                        case '=': return val == compVal;
                        case '!=': case '<>': return val != compVal;
                        case '>': return val > compVal;
                        case '<': return val < compVal;
                        case '>=': return val >= compVal;
                        case '<=': return val <= compVal;
                        case 'LIKE': return this.likeMatch(String(val), compVal);
                    }
                }
            }
            return false;
        }

        parseValue(str) {
            str = str.trim();
            if (str.startsWith("'") && str.endsWith("'")) return str.slice(1, -1);
            if (str.startsWith('"') && str.endsWith('"')) return str.slice(1, -1);
            const num = Number(str);
            return isNaN(num) ? str : num;
        }

        likeMatch(str, pattern) {
            // Convertir LIKE a regex simple
            const regex = new RegExp('^' + pattern.replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i');
            return regex.test(str);
        }

        performJoin(leftRows, leftTable, rightTable, leftKey, rightKey, isLeftJoin) {
            const rightRows = this.cloneTable(rightTable);
            const leftKeyCol = leftKey.split('.').pop();
            const rightKeyCol = rightKey.split('.').pop();
            
            const rightMap = {};
            rightRows.forEach(r => {
                const key = r[rightKeyCol];
                if (!rightMap[key]) rightMap[key] = [];
                rightMap[key].push(r);
            });

            const result = [];
            leftRows.forEach(lrow => {
                const key = lrow[leftKeyCol];
                const matches = rightMap[key] || [];
                if (matches.length > 0) {
                    matches.forEach(rrow => {
                        result.push({ ...lrow, ...rrow });
                    });
                } else if (isLeftJoin) {
                    // LEFT JOIN: incluir fila izquierda con nulls a la derecha
                    const emptyRight = {};
                    Object.keys(rightRows[0] || {}).forEach(k => emptyRight[k] = null);
                    result.push({ ...lrow, ...emptyRight });
                }
            });
            return result;
        }

        groupBy(rows, groupByCols, selectCols) {
            const groups = groupByCols.split(',').map(c => c.trim());
            const map = new Map();
            
            rows.forEach(row => {
                const key = groups.map(g => row[g]).join('|');
                if (!map.has(key)) {
                    map.set(key, { _group: {}, rows: [] });
                    groups.forEach(g => map.get(key)._group[g] = row[g]);
                }
                map.get(key).rows.push(row);
            });

            // Calcular agregaciones para cada grupo
            return Array.from(map.values()).map(g => {
                const result = { ...g._group };
                // Detectar funciones de agregación en selectCols
                const aggMatches = selectCols.match(/(COUNT|SUM|AVG|MIN|MAX)\(([^)]+)\)/gi);
                if (aggMatches) {
                    aggMatches.forEach(agg => {
                        const [, func, col] = agg.match(/(COUNT|SUM|AVG|MIN|MAX)\(([^)]+)\)/i);
                        const values = g.rows.map(r => r[col.trim()]).filter(v => v != null);
                        switch (func.toUpperCase()) {
                            case 'COUNT': result[`${func}(${col})`] = values.length; break;
                            case 'SUM': result[`${func}(${col})`] = values.reduce((a,b) => a+b, 0); break;
                            case 'AVG': result[`${func}(${col})`] = values.reduce((a,b) => a+b, 0) / values.length; break;
                            case 'MIN': result[`${func}(${col})`] = Math.min(...values); break;
                            case 'MAX': result[`${func}(${col})`] = Math.max(...values); break;
                        }
                    });
                }
                return result;
            });
        }

        projectColumns(rows, selectCols, isGrouped) {
            if (selectCols.trim() === '*') return rows;
            
            const cols = selectCols.split(',').map(c => c.trim());
            return rows.map(row => {
                const newRow = {};
                cols.forEach(col => {
                    // Manejar alias: col AS alias
                    const aliasMatch = col.match(/^(.+?)\s+AS\s+(\w+)$/i);
                    if (aliasMatch) {
                        newRow[aliasMatch[2]] = row[aliasMatch[1].trim()] ?? row[col];
                    } else if (col.includes('(') && col.includes(')')) {
                        // Función de agregación
                        newRow[col] = row[col];
                    } else {
                        newRow[col] = row[col];
                    }
                });
                return newRow;
            });
        }

        orderBy(rows, orderByClause) {
            const parts = orderByClause.split(',').map(p => p.trim());
            return rows.sort((a, b) => {
                for (const part of parts) {
                    const [col, dir] = part.split(/\s+/);
                    const desc = (dir || '').toUpperCase() === 'DESC';
                    const va = a[col]; const vb = b[col];
                    if (va < vb) return desc ? 1 : -1;
                    if (va > vb) return desc ? -1 : 1;
                }
                return 0;
            });
        }

        // --- DML: INSERT ---
        executeInsert(sql) {
            const match = sql.match(/^INSERT\s+INTO\s+(\w+)\s*\(([^)]+)\)\s*VALUES\s*\((.+)\)$/is);
            if (!match) throw new Error('Sintaxis INSERT no reconocida');
            
            const [, tableName, colsStr, valuesStr] = match;
            if (!this.tables[tableName]) throw new Error(`Tabla '${tableName}' no existe`);

            const cols = colsStr.split(',').map(c => c.trim());
            // Parsear valores (simple, sin comillas anidadas)
            const values = this.parseValues(valuesStr);
            
            if (cols.length !== values.length) {
                throw new Error('Número de columnas no coincide con valores');
            }

            const newRow = {};
            cols.forEach((c, i) => newRow[c] = values[i]);
            
            // Auto-increment ID si no se provee
            if (!newRow.id) {
                const maxId = Math.max(0, ...this.tables[tableName].map(r => r.id || 0));
                newRow.id = maxId + 1;
            }

            this.tables[tableName].push(newRow);
            return { type: 'message', data: `1 fila insertada en ${tableName}` };
        }

        parseValues(str) {
            // Split por comas fuera de comillas
            const result = [];
            let current = '';
            let inQuotes = false;
            let quoteChar = '';
            
            for (let i = 0; i < str.length; i++) {
                const ch = str[i];
                if ((ch === "'" || ch === '"') && !inQuotes) {
                    inQuotes = true;
                    quoteChar = ch;
                    current += ch;
                } else if (ch === quoteChar && inQuotes) {
                    inQuotes = false;
                    quoteChar = '';
                    current += ch;
                } else if (ch === ',' && !inQuotes) {
                    result.push(current.trim());
                    current = '';
                } else {
                    current += ch;
                }
            }
            if (current) result.push(current.trim());
            
            return result.map(v => this.parseValue(v));
        }

        // --- DML: UPDATE ---
        executeUpdate(sql) {
            const match = sql.match(/^UPDATE\s+(\w+)\s+SET\s+(.+?)(?:\s+WHERE\s+(.+))?$/is);
            if (!match) throw new Error('Sintaxis UPDATE no reconocida');
            
            const [, tableName, setClause, whereClause] = match;
            if (!this.tables[tableName]) throw new Error(`Tabla '${tableName}' no existe`);

            const setParts = setClause.split(',').map(s => s.trim());
            const updates = {};
            setParts.forEach(p => {
                const [col, val] = p.split('=').map(s => s.trim());
                updates[col] = this.parseValue(val);
            });

            let affected = 0;
            this.tables[tableName] = this.tables[tableName].map(row => {
                if (!whereClause || this.evalWhere(row, whereClause)) {
                    affected++;
                    return { ...row, ...updates };
                }
                return row;
            });

            return { type: 'message', data: `${affected} fila(s) actualizada(s)` };
        }

        // --- DML: DELETE ---
        executeDelete(sql) {
            const match = sql.match(/^DELETE\s+FROM\s+(\w+)(?:\s+WHERE\s+(.+))?$/is);
            if (!match) throw new Error('Sintaxis DELETE no reconocida');
            
            const [, tableName, whereClause] = match;
            if (!this.tables[tableName]) throw new Error(`Tabla '${tableName}' no existe`);

            const before = this.tables[tableName].length;
            this.tables[tableName] = this.tables[tableName].filter(row => 
                !whereClause || !this.evalWhere(row, whereClause)
            );
            const affected = before - this.tables[tableName].length;

            return { type: 'message', data: `${affected} fila(s) eliminada(s)` };
        }

        // --- DDL: CREATE TABLE ---
        executeCreateTable(sql) {
            const match = sql.match(/^CREATE\s+TABLE\s+(\w+)\s*\(([^)]+)\)/is);
            if (!match) throw new Error('Sintaxis CREATE TABLE no reconocida');
            
            const [, tableName] = match;
            if (this.tables[tableName]) throw new Error(`Tabla '${tableName}' ya existe`);
            
            this.tables[tableName] = [];
            return { type: 'message', data: `Tabla '${tableName}' creada (vacía)` };
        }

        executeDropTable(sql) {
            const match = sql.match(/^DROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?(\w+)/i);
            if (!match) throw new Error('Sintaxis DROP TABLE no reconocida');
            
            const [, tableName] = match;
            delete this.tables[tableName];
            return { type: 'message', data: `Tabla '${tableName}' eliminada` };
        }

        executeTruncate(sql) {
            const match = sql.match(/^TRUNCATE\s+TABLE\s+(\w+)/i);
            if (!match) throw new Error('Sintaxis TRUNCATE no reconocida');
            
            const [, tableName] = match;
            if (!this.tables[tableName]) throw new Error(`Tabla '${tableName}' no existe`);
            
            this.tables[tableName] = [];
            return { type: 'message', data: `Tabla '${tableName}' truncada` };
        }

        executeAlterTable(sql) {
            return { type: 'message', data: `ALTER TABLE simulado: ${sql}` };
        }

        getTables() {
            return Object.keys(this.tables);
        }

        getTableSchema(tableName) {
            const rows = this.tables[tableName];
            if (!rows || rows.length === 0) return {};
            return Object.keys(rows[0]).reduce((acc, key) => {
                acc[key] = typeof rows[0][key];
                return acc;
            }, {});
        }
    }

    // ========================================
    // EDITOR Y UI
    // ========================================
    class SQLEditor {
        constructor() {
            this.engine = new SimpleSQLEngine();
            this.editor = document.getElementById('sqlEditor');
            this.lineNumbers = document.getElementById('lineNumbers');
            this.runBtn = document.getElementById('runBtn');
            this.clearBtn = document.getElementById('clearBtn');
            this.exampleSelect = document.getElementById('exampleSelect');
            this.resultsWrapper = document.getElementById('resultsWrapper');
            this.resultsPlaceholder = document.getElementById('resultsPlaceholder');
            this.resultsTableContainer = document.getElementById('resultsTableContainer');
            this.resultsTable = document.getElementById('resultsTable');
            this.resultsError = document.getElementById('resultsError');
            this.resultsMessage = document.getElementById('resultsMessage');
            this.editorStatus = document.getElementById('editorStatus');
            this.cursorPosition = document.getElementById('cursorPosition');
            this.queryTime = document.getElementById('queryTime');
            this.rowCount = document.getElementById('rowCount');
            this.resizer = document.getElementById('resizer');
            this.editorPanel = document.querySelector('.editor-panel');
            this.resultsPanel = document.querySelector('.results-panel');

            this.init();
        }

        init() {
            this.setupEventListeners();
            this.updateLineNumbers();
            this.updateCursorPosition();
            this.loadExample('');
            console.log('🔬 Lab SQL inicializado');
        }

        setupEventListeners() {
            // Editor events
            this.editor.addEventListener('input', () => {
                this.updateLineNumbers();
                this.updateStatus('Editando...');
            });

            this.editor.addEventListener('scroll', () => {
                this.lineNumbers.scrollTop = this.editor.scrollTop;
            });

            this.editor.addEventListener('keyup', () => this.updateCursorPosition());
            this.editor.addEventListener('click', () => this.updateCursorPosition());

            // Keyboard shortcuts
            this.editor.addEventListener('keydown', (e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                    e.preventDefault();
                    this.runQuery();
                }
                if ((e.ctrlKey || e.metaKey) && e.key === ' ') {
                    e.preventDefault();
                    this.showAutocomplete();
                }
                if (e.key === 'Tab') {
                    e.preventDefault();
                    this.insertAtCursor('    ');
                }
            });

            // Buttons
            this.runBtn.addEventListener('click', () => this.runQuery());
            this.clearBtn.addEventListener('click', () => this.clearEditor());

            // Example select
            this.exampleSelect.addEventListener('change', (e) => {
                this.loadExample(e.target.value);
            });

            // Resizer
            this.setupResizer();
        }

        setupResizer() {
            let isDragging = false;
            let startX, startWidthEditor, startWidthResults;

            this.resizer.addEventListener('mousedown', (e) => {
                isDragging = true;
                this.resizer.classList.add('dragging');
                startX = e.clientX;
                startWidthEditor = this.editorPanel.offsetWidth;
                startWidthResults = this.resultsPanel.offsetWidth;
                document.body.style.cursor = 'col-resize';
                document.body.style.userSelect = 'none';
                e.preventDefault();
            });

            document.addEventListener('mousemove', (e) => {
                if (!isDragging) return;
                const delta = e.clientX - startX;
                const containerWidth = this.editorPanel.parentElement.offsetWidth;
                const newEditorWidth = Math.max(200, Math.min(containerWidth - 200, startWidthEditor + delta));
                const newResultsWidth = containerWidth - newEditorWidth - 4; // 4px resizer

                this.editorPanel.style.flex = `0 0 ${newEditorWidth}px`;
                this.resultsPanel.style.flex = `0 0 ${newResultsWidth}px`;
            });

            document.addEventListener('mouseup', () => {
                if (isDragging) {
                    isDragging = false;
                    this.resizer.classList.remove('dragging');
                    document.body.style.cursor = '';
                    document.body.style.userSelect = '';
                }
            });
        }

        updateLineNumbers() {
            const lines = this.editor.value.split('\n');
            const lineCount = lines.length;
            this.lineNumbers.innerHTML = Array.from({ length: lineCount }, (_, i) => 
                `<div>${i + 1}</div>`
            ).join('');
        }

        updateCursorPosition() {
            const pos = this.editor.selectionStart;
            const text = this.editor.value.substring(0, pos);
            const lines = text.split('\n');
            const line = lines.length;
            const col = lines[lines.length - 1].length + 1;
            this.cursorPosition.textContent = `Ln ${line}, Col ${col}`;
        }

        updateStatus(msg) {
            this.editorStatus.textContent = msg;
        }

        loadExample(key) {
            if (!key || !EXAMPLES[key]) {
                this.editor.value = '';
                this.exampleSelect.value = '';
                this.updateLineNumbers();
                return;
            }
            this.editor.value = EXAMPLES[key];
            this.updateLineNumbers();
            this.updateStatus(`Ejemplo cargado: ${this.exampleSelect.options[this.exampleSelect.selectedIndex].text}`);
            this.editor.focus();
        }

        clearEditor() {
            this.editor.value = '';
            this.updateLineNumbers();
            this.updateCursorPosition();
            this.showPlaceholder();
            this.updateStatus('Editor limpiado');
            this.editor.focus();
        }

        runQuery() {
            const sql = this.editor.value.trim();
            if (!sql) {
                this.showError('Escribe una consulta SQL primero');
                return;
            }

            this.updateStatus('Ejecutando...');
            this.runBtn.disabled = true;
            this.runBtn.textContent = '⏳ Ejecutando...';

            // Simular latencia de red
            setTimeout(() => {
                const start = performance.now();
                const result = this.engine.execute(sql);
                const elapsed = (performance.now() - start).toFixed(2);

                this.queryTime.textContent = `${elapsed} ms`;

                switch (result.type) {
                    case 'table':
                        this.showTable(result.data);
                        this.rowCount.textContent = `${result.data.length} fila(s)`;
                        this.updateStatus('Consulta exitosa');
                        break;
                    case 'message':
                        this.showMessage(result.data);
                        this.rowCount.textContent = '—';
                        this.updateStatus('Comando ejecutado');
                        break;
                    case 'error':
                        this.showError(result.data);
                        this.rowCount.textContent = '—';
                        this.updateStatus('Error en consulta');
                        break;
                }

                this.runBtn.disabled = false;
                this.runBtn.innerHTML = '▶ Ejecutar';
            }, 50);
        }

        showTable(data) {
            this.hideAllResults();
            this.resultsTableContainer.style.display = 'block';

            if (!data || data.length === 0) {
                this.resultsTable.innerHTML = '<thead><tr><th>Sin resultados</th></tr></thead><tbody></tbody>';
                return;
            }

            const columns = Object.keys(data[0]);
            
            // Header
            const thead = document.createElement('thead');
            thead.innerHTML = '<tr>' + columns.map(c => `<th>${this.escapeHtml(c)}</th>`).join('') + '</tr>';
            
            // Body
            const tbody = document.createElement('tbody');
            data.forEach(row => {
                const tr = document.createElement('tr');
                tr.innerHTML = columns.map(c => {
                    const val = row[c];
                    const display = val === null ? '<em>NULL</em>' : 
                                   typeof val === 'number' ? val.toLocaleString() : 
                                   this.escapeHtml(String(val));
                    return `<td>${display}</td>`;
                }).join('');
                tbody.appendChild(tr);
            });

            this.resultsTable.innerHTML = '';
            this.resultsTable.appendChild(thead);
            this.resultsTable.appendChild(tbody);
        }

        showMessage(msg) {
            this.hideAllResults();
            this.resultsMessage.style.display = 'block';
            this.resultsMessage.textContent = msg;
        }

        showError(msg) {
            this.hideAllResults();
            this.resultsError.style.display = 'block';
            this.resultsError.textContent = msg;
        }

        showPlaceholder() {
            this.hideAllResults();
            this.resultsPlaceholder.style.display = 'flex';
        }

        hideAllResults() {
            this.resultsPlaceholder.style.display = 'none';
            this.resultsTableContainer.style.display = 'none';
            this.resultsError.style.display = 'none';
            this.resultsMessage.style.display = 'none';
        }

        escapeHtml(str) {
            return str.replace(/&/g, '&')
                      .replace(/</g, '<')
                      .replace(/>/g, '>')
                      .replace(/"/g, '"')
                      .replace(/'/g, '&#039;');
        }

        insertAtCursor(text) {
            const start = this.editor.selectionStart;
            const end = this.editor.selectionEnd;
            this.editor.value = this.editor.value.substring(0, start) + text + this.editor.value.substring(end);
            this.editor.selectionStart = this.editor.selectionEnd = start + text.length;
            this.editor.focus();
            this.updateLineNumbers();
            this.updateCursorPosition();
        }

        showAutocomplete() {
            // Autocompletado simple: sugerencias de palabras clave y tablas
            const keywords = [
                'SELECT', 'FROM', 'WHERE', 'JOIN', 'INNER JOIN', 'LEFT JOIN',
                'GROUP BY', 'ORDER BY', 'LIMIT', 'HAVING',
                'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE FROM',
                'CREATE TABLE', 'DROP TABLE', 'ALTER TABLE', 'TRUNCATE',
                'AND', 'OR', 'NOT', 'IN', 'LIKE', 'BETWEEN', 'IS NULL',
                'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'AS', 'DISTINCT'
            ];
            const tables = this.engine.getTables();
            const columns = tables.flatMap(t => Object.keys(this.engine.getTableSchema(t)));

            const suggestions = [...keywords, ...tables, ...columns];
            const pos = this.editor.selectionStart;
            const beforeCursor = this.editor.value.substring(0, pos);
            const lastWord = beforeCursor.match(/[\w_]+$/);
            
            if (!lastWord) return;
            
            const prefix = lastWord[0].toUpperCase();
            const matches = suggestions.filter(s => s.toUpperCase().startsWith(prefix));
            
            if (matches.length === 1) {
                const completion = matches[0].slice(prefix.length);
                this.insertAtCursor(completion);
            } else if (matches.length > 1) {
                // Mostrar tooltip simple (podría mejorarse con dropdown)
                this.updateStatus(`Sugerencias: ${matches.slice(0, 8).join(', ')}${matches.length > 8 ? '...' : ''}`);
            }
        }
    }

    // ========================================
    // INICIALIZACIÓN
    // ========================================
    document.addEventListener('DOMContentLoaded', () => {
        window.sqlEditor = new SQLEditor();
        
        // Exponer engine para debugging
        window.sqlEngine = window.sqlEditor.engine;
    });

})();