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
            this.resetTables();
            this.history = [];
            this.snapshot = null;
            this.executedLog = [];
        }

        resetTables() {
            this.tables = JSON.parse(JSON.stringify(SAMPLE_DB));
            this.schemas = {};
            for (const [name, rows] of Object.entries(this.tables)) {
                if (rows.length > 0) {
                    const sample = rows[0];
                    this.schemas[name] = Object.keys(sample).map(c => ({
                        name: c,
                        type: this.inferType(sample[c]),
                        pk: c === 'id'
                    }));
                }
            }
            this.executedLog = [];
        }

        inferType(val) {
            if (typeof val === 'number') return 'DECIMAL(12,2)';
            if (val === null) return 'VARCHAR(150)';
            return 'VARCHAR(150)';
        }

        saveSnapshot() {
            this.snapshot = JSON.parse(JSON.stringify(this.tables));
        }

        restoreSnapshot() {
            if (this.snapshot) {
                this.tables = JSON.parse(JSON.stringify(this.snapshot));
                return true;
            }
            return false;
        }

        stripComments(sql) {
            return sql
                .replace(/\/\*[\s\S]*?\*\//g, '')
                .replace(/--[^\n]*/g, '')
                .replace(/#[^\n]*/g, '');
        }

        executeScript(rawSql) {
            const cleaned = this.stripComments(rawSql);
            const statements = cleaned.split(';')
                .map(s => s.trim())
                .filter(s => s.length > 0);
            if (statements.length === 0) {
                return { type: 'error', data: 'No hay consulta válida (los comentarios se ignoran)' };
            }
            const results = [];
            let allOk = true;
            for (const stmt of statements) {
                const r = this.execute(stmt);
                results.push(r);
                // Acumular en el SQL completo solo lo que se ejecutó sin error
                if (r.type === 'error') {
                    allOk = false;
                } else {
                    this.executedLog.push(stmt.endsWith(';') ? stmt : stmt + ';');
                }
            }
            const lastError = results.find(r => r.type === 'error');
            const lastTable = [...results].reverse().find(r => r.type === 'table');
            let result;
            if (lastError) result = lastError;
            else if (results.length === 1) result = results[0];
            else if (lastTable) result = lastTable;
            else result = results[results.length - 1];
            result.all = results;
            result.allOk = allOk;
            return result;
        }

        getExecutedScript() {
            return this.executedLog.join('\n');
        }

        addHistory(sql, resultType) {
            const cleaned = this.stripComments(sql).trim();
            const lines = cleaned.split('\n');
            this.history.unshift({
                sql: lines.slice(0, 3).join('\n') + (lines.length > 3 ? '\n…' : ''),
                full: cleaned,
                result: resultType,
                time: new Date().toLocaleTimeString()
            });
            if (this.history.length > 30) this.history.pop();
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

        // --- SELECT robusto: múltiples JOIN, plain JOIN, subconsultas escalares ---
        executeSelect(sql) {
            const src = sql.replace(/\s+/g, ' ').trim();
            const m = src.match(/^SELECT\s+(.+?)\s+FROM\s+(.+?)(?:\s+WHERE\s+(.+?))?(?:\s+GROUP\s+BY\s+(.+?))?(?:\s+ORDER\s+BY\s+(.+?))?(?:\s+LIMIT\s+(\d+))?$/i);
            if (!m) throw new Error('Sintaxis SELECT no reconocida');

            const selectCols = m[1];
            let fromPart = m[2];
            const whereClause = m[3];
            const groupByClause = m[4];
            const orderByClause = m[5];
            const limitClause = m[6];

            // FROM puede ser "tabla t" o "tabla AS t"; tomar solo el nombre real
            const fromNameMatch = fromPart.trim().match(/^(\w+)/);
            if (!fromNameMatch) throw new Error('Tabla en FROM no válida');
            const fromTable = fromNameMatch[1];
            if (!this.tables[fromTable]) throw new Error(`Tabla '${fromTable}' no existe`);

            let rows = this.cloneTable(fromTable);

            // JOINs (múltiples, plain / INNER / LEFT)
            const joinRegex = /(LEFT\s+)?(?:INNER\s+)?JOIN\s+(\w+)(?:\s+(?:AS\s+)?\w+)?\s+ON\s+([\w.]+)\s*=\s*([\w.]+)/gi;
            let jm;
            while ((jm = joinRegex.exec(fromPart)) !== null) {
                const isLeft = !!jm[1];
                const joinTable = jm[2];
                const leftKey = jm[3];
                const rightKey = jm[4];
                rows = this.performJoin(rows, fromTable, joinTable, leftKey, rightKey, isLeft);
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

            // SELECT columns (con alias)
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
            return this.executeSelect(sql);
        }

        cloneTable(name) {
            return JSON.parse(JSON.stringify(this.tables[name] || []));
        }

        evalWhere(row, condition) {
            // Subconsulta escalar: col OP (SELECT ...)
            const subMatch = condition.match(/^([\w.]+)\s*(>=|<=|!=|<>|<|>|=)\s*\(SELECT\s+(.+?)\)$/i);
            if (subMatch) {
                const left = subMatch[1].split('.').pop();
                const op = subMatch[2];
                const subResult = this.execute('SELECT ' + subMatch[3]);
                if (!subResult || subResult.type !== 'table' || subResult.data.length === 0) return false;
                const rightVal = Object.values(subResult.data[0])[0];
                return this.compare(row[left], op, rightVal);
            }

            const cond = condition.trim();
            // Paréntesis para agrupar: (A) AND (B)
            if (cond.startsWith('(') && this.balancedParen(cond)) {
                const inner = cond.slice(1, cond.lastIndexOf(')'));
                const rest = cond.slice(cond.lastIndexOf(')') + 1).trim();
                if (rest.startsWith('AND')) return this.evalWhere(row, inner) && this.evalWhere(row, rest.slice(3).trim());
                if (rest.startsWith('OR')) return this.evalWhere(row, inner) || this.evalWhere(row, rest.slice(2).trim());
                return this.evalWhere(row, inner);
            }

            if (cond.includes(' AND ')) {
                return cond.split(/\s+AND\s+/).every(c => this.evalWhere(row, c.trim()));
            }
            if (cond.includes(' OR ')) {
                return cond.split(/\s+OR\s+/).some(c => this.evalWhere(row, c.trim()));
            }

            const ops = ['>=', '<=', '!=', '<>', '>', '<', '=', 'LIKE'];
            for (const op of ops) {
                const idx = cond.indexOf(op);
                if (idx > 0) {
                    const left = cond.substring(0, idx).trim().split('.').pop();
                    const right = cond.substring(idx + op.length).trim();
                    return this.compare(row[left], op, this.parseValue(right));
                }
            }
            return false;
        }

        compare(a, op, b) {
            switch (op) {
                case '=': return a == b;
                case 'object': return false;
                case '!=': case '<>': return a != b;
                case '>': return a > b;
                case '<': return a < b;
                case '>=': return a >= b;
                case '<=': return a <= b;
                case 'LIKE': return this.likeMatch(String(a), b);
                default: return false;
            }
        }

        balancedParen(s) {
            let depth = 0;
            for (const ch of s) {
                if (ch === '(') depth++;
                else if (ch === ')') { depth--; if (depth < 0) return false; }
            }
            return depth === 0;
        }

        parseValue(str) {
            str = str.trim();
            if (str.startsWith("'") && str.endsWith("'")) return str.slice(1, -1);
            if (str.startsWith('"') && str.endsWith('"')) return str.slice(1, -1);
            const num = Number(str);
            return isNaN(num) ? str : num;
        }

        likeMatch(str, pattern) {
            const regex = new RegExp('^' + pattern.replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i');
            return regex.test(str);
        }

        performJoin(leftRows, leftTable, rightTable, leftKey, rightKey, isLeftJoin) {
            if (!this.tables[rightTable]) throw new Error(`Tabla '${rightTable}' no existe`);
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
                    matches.forEach(rrow => { result.push({ ...lrow, ...rrow }); });
                } else if (isLeftJoin) {
                    const emptyRight = {};
                    Object.keys(rightRows[0] || {}).forEach(k => emptyRight[k] = null);
                    result.push({ ...lrow, ...emptyRight });
                }
            });
            return result;
        }

        groupBy(rows, groupByCols, selectCols) {
            const groups = groupByCols.split(',').map(c => {
                const clean = c.trim().split('.').pop().trim();
                return clean;
            });
            const map = new Map();

            rows.forEach(row => {
                const key = groups.map(g => row[g]).join('|');
                if (!map.has(key)) {
                    map.set(key, { _group: {}, rows: [] });
                    groups.forEach(g => map.get(key)._group[g] = row[g]);
                }
                map.get(key).rows.push(row);
            });

            return Array.from(map.values()).map(g => {
                const result = { ...g._group };
                const aggMatches = selectCols.match(/(COUNT|SUM|AVG|MIN|MAX)\s*\(\s*([^)]+?)\s*\)/gi);
                if (aggMatches) {
                    aggMatches.forEach(agg => {
                        const am = agg.match(/(COUNT|SUM|AVG|MIN|MAX)\s*\(\s*([^)]+?)\s*\)/i);
                        const func = am[1].toUpperCase();
                        let col = am[2].trim();
                        if (col.toUpperCase() === 'DISTINCT') col = am[2].replace(/DISTINCT/i, '').trim();
                        const colClean = col.split('.').pop().trim();
                        const aliasMatch = selectCols.match(new RegExp(agg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s+AS\\s+(\\w+)', 'i'));
                        const outKey = aliasMatch ? aliasMatch[1] : `${func}(${col})`;
                        const values = g.rows.map(r => r[colClean]).filter(v => v != null);
                        let val;
                        switch (func) {
                            case 'COUNT': val = values.length; break;
                            case 'SUM': val = values.reduce((a, b) => a + b, 0); break;
                            case 'AVG': val = values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0; break;
                            case 'MIN': val = values.length ? Math.min(...values) : null; break;
                            case 'MAX': val = values.length ? Math.max(...values) : null; break;
                        }
                        result[outKey] = val;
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
                    const aliasMatch = col.match(/^(?:[\w.]+\s+AS\s+|\s*)?(\w+)\s+AS\s+(\w+)$/i) || col.match(/^(.+?)\s+AS\s+(\w+)$/i);
                    if (aliasMatch && col.toUpperCase().includes(' AS ')) {
                        const expr = aliasMatch[1].trim();
                        if (expr.includes('(')) {
                            // función de agregación ya calculada
                            const key = Object.keys(row).find(k => k.replace(/\s+/g, '').toUpperCase() === col.replace(/\s+/g, '').toUpperCase().replace(/\s+AS\s+\w+$/i, '').toUpperCase());
                            newRow[aliasMatch[2]] = row[key] !== undefined ? row[key] : row[expr];
                        } else {
                            const realCol = expr.split('.').pop();
                            newRow[aliasMatch[2]] = row[realCol] ?? row[expr];
                        }
                    } else if (col.includes('(') && col.includes(')')) {
                        // función de agregación sin alias: buscar clave existente
                        const found = Object.keys(row).find(k => k.toUpperCase().replace(/\s+/g, '') === col.toUpperCase().replace(/\s+/g, ''));
                        newRow[col] = found ? row[found] : row[col];
                    } else {
                        const realCol = col.split('.').pop();
                        newRow[col] = row[realCol] !== undefined ? row[realCol] : row[col];
                    }
                });
                return newRow;
            });
        }

        orderBy(rows, orderByClause) {
            const parts = orderByClause.split(',').map(p => p.trim());
            return rows.sort((a, b) => {
                for (const part of parts) {
                    const [colRaw, dir] = part.split(/\s+/);
                    const col = colRaw.split('.').pop();
                    const desc = (dir || '').toUpperCase() === 'DESC';
                    const va = a[col]; const vb = b[col];
                    if (va < vb) return desc ? 1 : -1;
                    if (va > vb) return desc ? -1 : 1;
                }
                return 0;
            });
        }

        // --- DML: INSERT (soporta múltiples tuplas) ---
        executeInsert(sql) {
            const match = sql.match(/^INSERT\s+INTO\s+(\w+)\s*\(([^)]+)\)\s*VALUES\s*(.+)$/is);
            if (!match) throw new Error('Sintaxis INSERT no reconocida');

            const [, tableName, colsStr, tuplesStr] = match;
            if (!this.tables[tableName]) throw new Error(`Tabla '${tableName}' no existe`);

            const cols = colsStr.split(',').map(c => c.trim());

            // Separar tuplas: (a,b),(c,d) respetando paréntesis
            const tuples = this.splitTuples(tuplesStr);

            let inserted = 0;
            for (const t of tuples) {
                const values = this.parseValues(t);
                if (cols.length !== values.length) {
                    throw new Error('Número de columnas no coincide con valores en una tupla');
                }
                const newRow = {};
                cols.forEach((c, i) => newRow[c] = values[i]);
                if (!newRow.id) {
                    const maxId = Math.max(0, ...this.tables[tableName].map(r => r.id || 0));
                    newRow.id = maxId + 1;
                }
                this.tables[tableName].push(newRow);
                inserted++;
            }

            return { type: 'message', data: `${inserted} fila(s) insertada(s) en ${tableName}` };
        }

        splitTuples(str) {
            const result = [];
            let depth = 0, current = '';
            for (let i = 0; i < str.length; i++) {
                const ch = str[i];
                if (ch === '(') { depth++; if (depth === 1) continue; }
                if (ch === ')') { depth--; if (depth === 0) { result.push(current.trim()); current = ''; continue; } }
                if (ch === ',' && depth === 0) continue; // separador entre tuplas (fuera de paréntesis)
                current += ch;
            }
            return result;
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

        // --- Generar script MySQL completo de la BD actual ---
        generateFullSQL() {
            const lines = [];
            lines.push('-- ========================================');
            lines.push('--  BASE DE DATOS: empresa (MySQL)');
            lines.push('--  Generado por el Laboratorio SQL');
            lines.push('-- ========================================');
            lines.push('');
            lines.push('CREATE DATABASE IF NOT EXISTS empresa;');
            lines.push('USE empresa;');
            lines.push('');

            const typeMap = { 'number': 'DECIMAL(12,2)', 'string': 'VARCHAR(150)', 'object': 'TEXT' };
            for (const [tableName, rows] of Object.entries(this.tables)) {
                // Schema: usar definiciones guardadas en this.schemas si existen
                lines.push(`-- Tabla: ${tableName}`);
                lines.push(`CREATE TABLE ${tableName} (`);
                const schema = this.schemas[tableName];
                if (schema && schema.length > 0) {
                    const colDefs = schema.map((c, i) => {
                        const pk = c.pk ? ' PRIMARY KEY AUTO_INCREMENT' : '';
                        const comma = i < schema.length - 1 ? ',' : '';
                        return `  ${c.name} ${c.type}${pk}${comma}`;
                    });
                    lines.push(colDefs.join('\n'));
                } else if (rows.length > 0) {
                    const sample = rows[0];
                    const cols = Object.keys(sample);
                    const colDefs = cols.map((c, i) => {
                        const t = typeMap[typeof sample[c]] || 'VARCHAR(150)';
                        const pk = c === 'id' ? ' PRIMARY KEY AUTO_INCREMENT' : '';
                        const comma = i < cols.length - 1 ? ',' : '';
                        return `  ${c} ${t}${pk}${comma}`;
                    });
                    lines.push(colDefs.join('\n'));
                } else {
                    lines.push('  id INT PRIMARY KEY AUTO_INCREMENT');
                }
                lines.push(');');
                lines.push('');

                // Data
                if (rows.length > 0) {
                    const cols = Object.keys(rows[0]);
                    const colList = cols.join(', ');
                    lines.push(`INSERT INTO ${tableName} (${colList}) VALUES`);
                    const valueLines = rows.map(r => {
                        const vals = cols.map(c => {
                            const v = r[c];
                            if (v === null) return 'NULL';
                            if (typeof v === 'number') return String(v);
                            return `'${String(v).replace(/'/g, "''")}'`;
                        });
                        return `  (${vals.join(', ')})`;
                    });
                    lines.push(valueLines.join(',\n') + ';');
                    lines.push('');
                }
            }
            return lines.join('\n');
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
            const match = sql.match(/^CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(\w+)\s*\(([^;]+)\)/is);
            if (!match) throw new Error('Sintaxis CREATE TABLE no reconocida');

            const [, tableName, body] = match;
            if (this.tables[tableName]) throw new Error(`Tabla '${tableName}' ya existe`);

            // Parsear definiciones de columnas
            const cols = this.parseColumnDefs(body);
            this.schemas[tableName] = cols;
            this.tables[tableName] = [];
            return { type: 'message', data: `Tabla '${tableName}' creada (${cols.length} columna(s))` };
        }

        parseColumnDefs(body) {
            const defs = [];
            // Separar por comas a nivel superior (respetando paréntesis)
            let depth = 0, current = '';
            for (let i = 0; i < body.length; i++) {
                const ch = body[i];
                if (ch === '(') depth++;
                if (ch === ')') depth--;
                if (ch === ',' && depth === 0) { defs.push(current.trim()); current = ''; }
                else current += ch;
            }
            if (current.trim()) defs.push(current.trim());

            const cols = [];
            defs.forEach(def => {
                const tokens = def.trim().split(/\s+/);
                const colName = tokens[0];
                if (!colName || /^(PRIMARY|FOREIGN|KEY|CONSTRAINT|UNIQUE|INDEX|CHECK)$/i.test(colName)) return;
                let colType = (tokens[1] || 'VARCHAR(150)').toUpperCase();
                const isPk = /PRIMARY\s+KEY/i.test(def);
                cols.push({ name: colName, type: colType, pk: isPk });
            });
            return cols;
        }

        executeDropTable(sql) {
            const match = sql.match(/^DROP\s+TABLE\s+(?:IF\s+EXISTS\s+)?(\w+)/i);
            if (!match) throw new Error('Sintaxis DROP TABLE no reconocida');
            
            const [, tableName] = match;
            if (!this.tables[tableName]) throw new Error(`Tabla '${tableName}' no existe`);
            delete this.tables[tableName];
            delete this.schemas[tableName];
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
            const upper = sql.toUpperCase();
            const tableNameMatch = sql.match(/ALTER\s+TABLE\s+(\w+)/i);
            if (!tableNameMatch) throw new Error('Sintaxis ALTER TABLE no reconocida');
            const tableName = tableNameMatch[1];
            if (!this.tables[tableName]) throw new Error(`Tabla '${tableName}' no existe`);
            if (!this.schemas[tableName]) this.schemas[tableName] = [];

            if (/\bADD\s+(?:COLUMN\s+)?(\w+)/i.test(sql)) {
                const colMatch = sql.match(/ADD\s+(?:COLUMN\s+)?(\w+)\s+([\w()]+)/i);
                if (!colMatch) throw new Error('No se pudo parsear ADD COLUMN');
                const colName = colMatch[1];
                const colType = (colMatch[2] || 'VARCHAR(150)').toUpperCase();
                if (!this.schemas[tableName].some(c => c.name === colName)) {
                    this.schemas[tableName].push({ name: colName, type: colType, pk: colName === 'id' });
                }
                this.tables[tableName].forEach(row => { if (!(colName in row)) row[colName] = null; });
                return { type: 'message', data: `Columna '${colName}' agregada a '${tableName}'` };
            }

            if (/\bMODIFY\s+COLUMN\b/i.test(upper) || /\bMODIFY\b/i.test(sql)) {
                const modMatch = sql.match(/MODIFY\s+(?:COLUMN\s+)?(\w+)\s+([\w()]+)/i);
                if (!modMatch) throw new Error('No se pudo parsear MODIFY COLUMN');
                const colName = modMatch[1];
                const colType = (modMatch[2] || 'VARCHAR(150)').toUpperCase();
                const col = this.schemas[tableName].find(c => c.name === colName);
                if (col) col.type = colType;
                return { type: 'message', data: `Columna '${colName}' modificada en '${tableName}'` };
            }

            if (/\bDROP\s+COLUMN\b/i.test(upper)) {
                const dropMatch = sql.match(/DROP\s+COLUMN\s+(\w+)/i);
                if (!dropMatch) throw new Error('No se pudo parsear DROP COLUMN');
                const colName = dropMatch[1];
                this.tables[tableName].forEach(row => { delete row[colName]; });
                this.schemas[tableName] = this.schemas[tableName].filter(c => c.name !== colName);
                return { type: 'message', data: `Columna '${colName}' eliminada de '${tableName}'` };
            }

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
            this.historyList = document.getElementById('historyList');
            this.saveBtn = document.getElementById('saveBtn');
            this.restoreBtn = document.getElementById('restoreBtn');
            this.resetBtn = document.getElementById('resetBtn');
            this.snapshotStatus = document.getElementById('snapshotStatus');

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
            this.saveBtn.addEventListener('click', () => this.saveState());
            this.restoreBtn.addEventListener('click', () => this.restoreState());
            this.resetBtn.addEventListener('click', () => this.resetState());

            const historyToggle = document.getElementById('historyToggle');
            const historyPanel = document.getElementById('historyPanel');
            if (historyToggle && historyPanel) {
                historyToggle.addEventListener('click', () => {
                    historyPanel.classList.toggle('open');
                    historyToggle.classList.toggle('active');
                });
            }

            // Modal: ver SQL completo
            const sqlViewBtn = document.getElementById('sqlViewBtn');
            const sqlModal = document.getElementById('sqlModal');
            const sqlModalCode = document.getElementById('sqlModalCode');
            const sqlModalClose = document.getElementById('sqlModalClose');
            const sqlModalBackdrop = document.getElementById('sqlModalBackdrop');
            const sqlCopyBtn = document.getElementById('sqlCopyBtn');
            const tabFull = document.getElementById('tabFull');
            const tabExec = document.getElementById('tabExec');
            if (sqlViewBtn && sqlModal) {
                let currentTab = 'full';
                const renderModal = () => {
                    if (currentTab === 'full') {
                        sqlModalCode.textContent = this.engine.generateFullSQL();
                    } else {
                        const exec = this.engine.getExecutedScript();
                        sqlModalCode.textContent = exec.length ? exec : '-- Aún no has ejecutado consultas con éxito.\n-- Cada código/ejemplo que se ejecute se acumula aquí.';
                    }
                };
                sqlViewBtn.addEventListener('click', () => {
                    currentTab = 'full';
                    tabFull.classList.add('active');
                    tabExec.classList.remove('active');
                    renderModal();
                    sqlModal.classList.add('open');
                    sqlModal.setAttribute('aria-hidden', 'false');
                });
                tabFull.addEventListener('click', () => {
                    currentTab = 'full';
                    tabFull.classList.add('active');
                    tabExec.classList.remove('active');
                    renderModal();
                });
                tabExec.addEventListener('click', () => {
                    currentTab = 'exec';
                    tabExec.classList.add('active');
                    tabFull.classList.remove('active');
                    renderModal();
                });
                const closeModal = () => {
                    sqlModal.classList.remove('open');
                    sqlModal.setAttribute('aria-hidden', 'true');
                };
                sqlModalClose.addEventListener('click', closeModal);
                sqlModalBackdrop.addEventListener('click', closeModal);
                sqlCopyBtn.addEventListener('click', () => {
                    const txt = sqlModalCode.textContent;
                    if (navigator.clipboard) {
                        navigator.clipboard.writeText(txt).then(() => {
                            sqlCopyBtn.textContent = ' ¡Copiado!';
                            setTimeout(() => { sqlCopyBtn.innerHTML = ' Copiar'; }, 1500);
                        });
                    }
                });
            }

            // Load query from index (via URL ?q= or sessionStorage)
            this.loadFromExternal();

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
                const result = this.engine.executeScript(sql);
                const elapsed = (performance.now() - start).toFixed(2);

                this.queryTime.textContent = `${elapsed} ms`;
                this.engine.addHistory(sql, result.type);
                this.renderHistory();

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

        renderHistory() {
            if (!this.historyList) return;
            if (this.engine.history.length === 0) {
                this.historyList.innerHTML = '<li class="history-empty">Sin consultas ejecutadas</li>';
                return;
            }
            this.historyList.innerHTML = this.engine.history.map(h => {
                const cls = h.result === 'error' ? 'err' : (h.result === 'table' ? 'ok' : 'msg');
                return `<li class="history-item" data-sql="${this.escapeAttr(h.full)}">
                    <span class="history-time">${h.time}</span>
                    <span class="history-badge ${cls}">${h.result}</span>
                    <pre class="history-sql">${this.escapeHtml(h.sql)}</pre>
                </li>`;
            }).join('');
            this.historyList.querySelectorAll('.history-item').forEach(li => {
                li.addEventListener('click', () => {
                    this.editor.value = li.dataset.sql;
                    this.updateLineNumbers();
                    this.updateCursorPosition();
                    this.editor.focus();
                    this.updateStatus('Consulta cargada desde historial');
                });
            });
        }

        saveState() {
            this.engine.saveSnapshot();
            if (this.snapshotStatus) {
                this.snapshotStatus.textContent = `Guardado a las ${new Date().toLocaleTimeString()}`;
                this.snapshotStatus.style.opacity = '1';
                setTimeout(() => { this.snapshotStatus.style.opacity = '0.5'; }, 2000);
            }
            this.updateStatus('Estado guardado (snapshot)');
        }

        restoreState() {
            if (this.engine.restoreSnapshot()) {
                this.updateStatus('Restaurado a versión anterior');
                this.showMessage('Base de datos restaurada al snapshot guardado.');
            } else {
                this.showMessage('No hay snapshot guardado. Usa "Guardar estado" primero.');
            }
        }

        resetState() {
            this.engine.resetTables();
            this.updateStatus('Base de datos reiniciada a datos de ejemplo');
            this.showMessage('Todas las modificaciones descartadas. Datos originales restaurados.');
        }

        loadFromExternal() {
            let sql = '';
            try {
                const params = new URLSearchParams(window.location.search);
                if (params.get('q')) sql = decodeURIComponent(params.get('q'));
                else if (sessionStorage.getItem('labQuery')) {
                    sql = sessionStorage.getItem('labQuery');
                    sessionStorage.removeItem('labQuery');
                }
            } catch (e) {}
            if (sql) {
                this.editor.value = sql;
                this.updateLineNumbers();
                this.updateCursorPosition();
                this.updateStatus('Consulta precargada desde la presentación');
                this.editor.focus();
            }
        }

        escapeAttr(str) {
            return str.replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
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