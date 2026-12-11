import * as XLSX from 'xlsx';

type Scalar = string | number | boolean | null;

function colLettersToIndex(letters: string): number {
  let idx = 0;
  const upper = letters.toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    idx = idx * 26 + (upper.charCodeAt(i) - 64);
  }
  return idx - 1;
}

function parseCellRef(ref: string): { col: number; row: number } | null {
  const match = ref.trim().match(/^\$?([A-Za-z]{1,3})\$?(\d+)$/);
  if (!match) return null;
  return {
    col: colLettersToIndex(match[1]),
    row: parseInt(match[2], 10) - 1,
  };
}

function dateToExcelSerial(year: number, month: number, day: number): number {
  const utc = Date.UTC(year, month - 1, day);
  const epoch = Date.UTC(1899, 11, 30);
  return Math.floor((utc - epoch) / 86400000);
}

function excelSerialToUtcDate(serial: number): Date {
  const epoch = Date.UTC(1899, 11, 30);
  return new Date(epoch + Math.floor(serial) * 86400000);
}

function parseFormattedNumberString(raw: string): number | null {
  let s = raw.trim().replace(/^R\$\s*/i, '').replace(/\s*[DC]$/i, '').trim();
  if (!s || s === '-' || s === '—') return null;
  const isParenNeg = s.startsWith('(') && s.endsWith(')');
  if (isParenNeg) s = s.slice(1, -1).trim();
  const isPct = s.endsWith('%');
  if (isPct) s = s.slice(0, -1).trim();

  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) {
    s = s.replace(/,/g, '');
  } else if (/^-?\d+,\d+$/.test(s)) {
    s = s.replace(',', '.');
  }

  const num = Number(s);
  if (!Number.isFinite(num)) return null;
  const signed = isParenNeg ? -Math.abs(num) : num;
  return isPct ? signed / 100 : signed;
}

function parsePtBrDateToSerial(raw: string): number | null {
  const m = raw.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const d = parseInt(m[1], 10);
  const mo = parseInt(m[2], 10);
  const y = parseInt(m[3], 10);
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return dateToExcelSerial(y, mo, d);
}

function toNumber(val: Scalar): number {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  if (typeof val === 'boolean') return val ? 1 : 0;
  if (val === null) return 0;
  return parseFormattedNumberString(String(val)) ?? 0;
}

function isNumericScalar(val: Scalar): boolean {
  if (typeof val === 'number') return Number.isFinite(val);
  if (val === null) return false;
  return parseFormattedNumberString(String(val)) !== null;
}

function toTruthy(val: Scalar): boolean {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') return val !== 0 && Number.isFinite(val);
  if (val === null) return false;
  const upper = String(val).trim().toUpperCase();
  if (!upper || upper === 'FALSE' || upper === 'FALSO' || upper === '0') return false;
  if (upper === 'TRUE' || upper === 'VERDADEIRO') return true;
  return true;
}

function splitTopLevelArgs(argStr: string): string[] {
  const args: string[] = [];
  let current = '';
  let depth = 0;
  let inDoubleQuotes = false;
  let inSingleQuotes = false;

  for (let i = 0; i < argStr.length; i++) {
    const ch = argStr[i];
    if (ch === '"' && !inSingleQuotes) {
      inDoubleQuotes = !inDoubleQuotes;
      current += ch;
    } else if (ch === "'" && !inDoubleQuotes) {
      inSingleQuotes = !inSingleQuotes;
      current += ch;
    } else if (!inDoubleQuotes && !inSingleQuotes) {
      if (ch === '(' || ch === '{') {
        depth++;
        current += ch;
      } else if (ch === ')' || ch === '}') {
        depth--;
        current += ch;
      } else if ((ch === ',' || ch === ';') && depth === 0) {
        args.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    } else {
      current += ch;
    }
  }
  if (current.trim().length > 0 || args.length > 0) {
    args.push(current.trim());
  }
  return args;
}

function splitTopLevelMul(expr: string): string[] {
  const parts: string[] = [];
  let current = '';
  let depth = 0;
  let inDouble = false;
  let inSingle = false;

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === '"' && !inSingle) {
      inDouble = !inDouble;
      current += ch;
    } else if (ch === "'" && !inDouble) {
      inSingle = !inSingle;
      current += ch;
    } else if (!inDouble && !inSingle) {
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      if (ch === '*' && depth === 0) {
        parts.push(current.trim());
        current = '';
        continue;
      }
      current += ch;
    } else {
      current += ch;
    }
  }
  if (current.trim()) parts.push(current.trim());
  return parts;
}

function hasTopLevelParenOrOp(expr: string): boolean {
  let inDouble = false;
  let inSingle = false;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (!inDouble && !inSingle) {
      if (ch === '(' || ch === ')' || ch === '+' || ch === '-' || ch === '*' || ch === '/') {
        return true;
      }
    }
  }
  return false;
}

function hasTopLevelColon(expr: string): boolean {
  let inDouble = false;
  let inSingle = false;
  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];
    if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (!inDouble && !inSingle && ch === ':') return true;
  }
  return false;
}

function isRangeLiteral(expr: string): boolean {
  const trimmed = expr.trim();
  return hasTopLevelColon(trimmed) && !hasTopLevelParenOrOp(trimmed);
}

function matchesCriteria(cellVal: Scalar, criteriaVal: Scalar): boolean {
  const critStr = criteriaVal === null ? '' : String(criteriaVal).trim();
  const cellStr = cellVal === null ? '' : String(cellVal).trim();

  const opMatch = critStr.match(/^(<=|>=|<>|<|>|=)(.*)$/);
  if (opMatch) {
    const op = opMatch[1];
    const rhsRaw = opMatch[2].trim();
    const rhsNum = parseFormattedNumberString(rhsRaw) ?? parsePtBrDateToSerial(rhsRaw);
    const lhsNum =
      typeof cellVal === 'number'
        ? cellVal
        : cellVal === null
        ? 0
        : parseFormattedNumberString(cellStr) ?? parsePtBrDateToSerial(cellStr) ?? 0;
    const lhsValid =
      typeof cellVal === 'number' ||
      cellVal === null ||
      isNumericScalar(cellVal) ||
      parsePtBrDateToSerial(cellStr) !== null;

    if (rhsRaw !== '' && rhsNum !== null && lhsValid) {
      switch (op) {
        case '=':
          return lhsNum === rhsNum;
        case '<>':
          return lhsNum !== rhsNum;
        case '<':
          return lhsNum < rhsNum;
        case '<=':
          return lhsNum <= rhsNum;
        case '>':
          return lhsNum > rhsNum;
        case '>=':
          return lhsNum >= rhsNum;
      }
    } else {
      const cmpL = cellStr.toLowerCase();
      const cmpR = rhsRaw.toLowerCase();
      if (op === '=' || op === '<>') {
        if (rhsRaw.includes('*') || rhsRaw.includes('?')) {
          const escaped = rhsRaw
            .replace(/[.+^${}()|[\]\\]/g, '\\$&')
            .replace(/\*/g, '.*')
            .replace(/\?/g, '.');
          const hit = new RegExp(`^${escaped}$`, 'i').test(cellStr);
          return op === '=' ? hit : !hit;
        }
        return op === '=' ? cmpL === cmpR : cmpL !== cmpR;
      }
    }
  }

  if (critStr.includes('*') || critStr.includes('?')) {
    const escaped = critStr
      .replace(/[.+^${}()|[\]\\]/g, '\\$&')
      .replace(/\*/g, '.*')
      .replace(/\?/g, '.');
    return new RegExp(`^${escaped}$`, 'i').test(cellStr);
  }

  // Blank cell equals 0 in Excel formulas (e.g. IF(B10=0, ...)), whereas "" string != 0
  if (cellVal === null && typeof criteriaVal === 'number' && criteriaVal === 0) {
    return true;
  }
  if (criteriaVal === null && typeof cellVal === 'number' && cellVal === 0) {
    return true;
  }

  // Compare numerically only when at least one side is an actual JS number
  // (prevents account codes stored as strings like "1.10" vs "1.1" from colliding)
  if (
    (typeof cellVal === 'number' && isNumericScalar(criteriaVal)) ||
    (typeof criteriaVal === 'number' && isNumericScalar(cellVal))
  ) {
    return toNumber(cellVal) === toNumber(criteriaVal);
  }

  return cellStr.toLowerCase() === critStr.toLowerCase();
}

export function evaluateUncachedFormulas(workbook: XLSX.WorkBook): void {
  const cache = new Map<string, Scalar>();

  const definedNames = new Map<string, string>();
  const rawNames = workbook.Workbook?.Names ?? [];
  for (const item of rawNames) {
    if (item?.Name && item?.Ref) {
      definedNames.set(item.Name.trim().toUpperCase(), item.Ref.trim());
    }
  }

  const stripAtOutsideQuotes = (input: string): string => {
    let out = '';
    let inDouble = false;
    let inSingle = false;
    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      if (ch === '"' && !inSingle) inDouble = !inDouble;
      else if (ch === "'" && !inDouble) inSingle = !inSingle;
      if (!inDouble && !inSingle && ch === '@') continue;
      out += ch;
    }
    return out;
  };

  const normalizeSheetKey = (s: string) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();

  const resolveSheetName = (rawName: string, fallbackSheet: string): string => {
    const unquoted = rawName.trim().replace(/^'(.*)'$/, '$1').replace(/''/g, "'");
    if (workbook.Sheets[unquoted]) return unquoted;
    const exactCI = workbook.SheetNames.find((n) => n.toLowerCase() === unquoted.toLowerCase());
    if (exactCI) return exactCI;
    const normTarget = normalizeSheetKey(unquoted);
    const accentMatch = workbook.SheetNames.find((n) => normalizeSheetKey(n) === normTarget);
    return accentMatch ?? fallbackSheet;
  };

  const getCellValue = (
    sheetName: string,
    row: number,
    col: number,
    visited: Set<string>
  ): Scalar => {
    const key = `${sheetName}!${row},${col}`;
    if (cache.has(key)) return cache.get(key) ?? null;

    const ws = workbook.Sheets[sheetName];
    if (!ws) return null;
    const addr = XLSX.utils.encode_cell({ r: row, c: col });
    const cell = ws[addr] as XLSX.CellObject | undefined;
    if (!cell) return null;

    const hasValidNonZeroCache =
      cell.t !== 'e' &&
      cell.v !== undefined &&
      cell.v !== null &&
      cell.v !== '' &&
      cell.v !== 0 &&
      cell.v !== '-' &&
      cell.v !== '—';

    if (!cell.f || hasValidNonZeroCache) {
      if (cell.v !== undefined && cell.v !== null && cell.v !== '' && cell.t !== 'e') {
        const scalar =
          typeof cell.v === 'number' || typeof cell.v === 'boolean' ? cell.v : String(cell.v);
        cache.set(key, scalar);
        return scalar;
      }
      if (!cell.f) return null;
    }

    if (visited.has(key)) {
      return 0;
    }
    visited.add(key);

    let computed: Scalar = null;
    try {
      computed = evalExpression(cell.f, sheetName, visited, row, col);
    } catch {
      computed = null;
    }

    visited.delete(key);

    if (computed === null && cell.v === 0 && cell.t !== 'e') {
      cache.set(key, 0);
      return 0;
    }

    cache.set(key, computed);

    if (computed !== null) {
      delete cell.w;
      if (typeof computed === 'number') {
        cell.t = 'n';
        cell.v = computed;
      } else if (typeof computed === 'boolean') {
        cell.t = 'b';
        cell.v = computed;
      } else {
        cell.t = 's';
        cell.v = String(computed);
      }
    }

    return computed;
  };

  const findTopLevelBangOutsideQuotes = (s: string): number => {
    let inSingle = false;
    let lastBang = -1;
    for (let i = 0; i < s.length; i++) {
      if (s[i] === "'") inSingle = !inSingle;
      else if (!inSingle && s[i] === '!') lastBang = i;
    }
    return lastBang;
  };

  const getRangeBounds = (
    rangeExpr: string,
    currentSheet: string,
    depth = 0
  ): { sheet: string; rMin: number; rMax: number; cMin: number; cMax: number } | null => {
    let targetSheet = currentSheet;
    let body = stripAtOutsideQuotes(rangeExpr.trim());

    if (depth < 4) {
      const defRef = definedNames.get(body.toUpperCase());
      if (defRef) {
        return getRangeBounds(defRef, currentSheet, depth + 1);
      }
    }

    // Handle optional sheet prefix on start (and even duplicated sheet prefix on end after ':')
    let colonIdx = -1;
    let inSingle = false;
    for (let i = 0; i < body.length; i++) {
      if (body[i] === "'") inSingle = !inSingle;
      else if (!inSingle && body[i] === ':') {
        colonIdx = i;
        break;
      }
    }

    if (colonIdx === -1) {
      const bangIdx = findTopLevelBangOutsideQuotes(body);
      if (bangIdx !== -1) {
        targetSheet = resolveSheetName(body.slice(0, bangIdx), currentSheet);
        body = body.slice(bangIdx + 1).trim();
      }
      const ref = parseCellRef(body);
      if (!ref) return null;
      return {
        sheet: targetSheet,
        rMin: ref.row,
        rMax: ref.row,
        cMin: ref.col,
        cMax: ref.col,
      };
    }

    let leftPart = body.slice(0, colonIdx).trim();
    let rightPart = body.slice(colonIdx + 1).trim();

    const leftBang = findTopLevelBangOutsideQuotes(leftPart);
    if (leftBang !== -1) {
      targetSheet = resolveSheetName(leftPart.slice(0, leftBang), currentSheet);
      leftPart = leftPart.slice(leftBang + 1).trim();
    }
    const rightBang = findTopLevelBangOutsideQuotes(rightPart);
    if (rightBang !== -1) {
      rightPart = rightPart.slice(rightBang + 1).trim();
    }

    const colOnlyStart = leftPart.match(/^\$?([A-Za-z]{1,3})$/);
    const colOnlyEnd = rightPart.match(/^\$?([A-Za-z]{1,3})$/);
    if (colOnlyStart && colOnlyEnd) {
      const ws = workbook.Sheets[targetSheet];
      const wsRange = ws?.['!ref']
        ? XLSX.utils.decode_range(ws['!ref'])
        : { s: { r: 0, c: 0 }, e: { r: 500, c: 30 } };
      return {
        sheet: targetSheet,
        rMin: wsRange.s.r,
        rMax: Math.min(wsRange.e.r, wsRange.s.r + 2500),
        cMin: Math.min(colLettersToIndex(colOnlyStart[1]), colLettersToIndex(colOnlyEnd[1])),
        cMax: Math.max(colLettersToIndex(colOnlyStart[1]), colLettersToIndex(colOnlyEnd[1])),
      };
    }

    const start = parseCellRef(leftPart);
    const end = parseCellRef(rightPart);
    if (!start || !end) return null;

    const rMin = Math.min(start.row, end.row);
    const cMin = Math.min(start.col, end.col);
    return {
      sheet: targetSheet,
      rMin,
      rMax: Math.min(Math.max(start.row, end.row), rMin + 2500),
      cMin,
      cMax: Math.min(Math.max(start.col, end.col), cMin + 60),
    };
  };

  const expandRange2D = (
    rangeExpr: string,
    currentSheet: string,
    visited: Set<string>
  ): Scalar[][] => {
    const bounds = getRangeBounds(rangeExpr, currentSheet);
    if (!bounds) return [];
    const matrix: Scalar[][] = [];
    for (let r = bounds.rMin; r <= bounds.rMax; r++) {
      const rowVals: Scalar[] = [];
      for (let c = bounds.cMin; c <= bounds.cMax; c++) {
        rowVals.push(getCellValue(bounds.sheet, r, c, visited));
      }
      matrix.push(rowVals);
    }
    return matrix;
  };

  const expandRange = (
    rangeExpr: string,
    currentSheet: string,
    visited: Set<string>
  ): Scalar[] => {
    return expandRange2D(rangeExpr, currentSheet, visited).flat();
  };

  const evalArrayOrScalar = (
    rawExpr: string,
    currentSheet: string,
    visited: Set<string>,
    ctxRow: number,
    ctxCol: number
  ): Scalar[] => {
    let expr = rawExpr.trim();
    let doubleNeg = false;
    if (expr.startsWith('--')) {
      doubleNeg = true;
      expr = expr.slice(2).trim();
    }
    if (expr.startsWith('(') && expr.endsWith(')')) {
      let d = 0;
      let wraps = true;
      let inD = false;
      let inS = false;
      for (let i = 0; i < expr.length - 1; i++) {
        const ch = expr[i];
        if (ch === '"' && !inS) inD = !inD;
        else if (ch === "'" && !inD) inS = !inS;
        else if (!inD && !inS) {
          if (ch === '(') d++;
          else if (ch === ')') d--;
          if (d === 0) {
            wraps = false;
            break;
          }
        }
      }
      if (wraps) expr = expr.slice(1, -1).trim();
    }

    // Handle additive OR-arrays like (A1:A10="x")+(B1:B10="x")
    const splitTopLevelAdd = (s: string): { left: string; op: '+' | '-'; right: string } | null => {
      let d = 0;
      let inD = false;
      let inS = false;
      for (let i = s.length - 1; i >= 0; i--) {
        const ch = s[i];
        if (ch === '"' && !inS) inD = !inD;
        else if (ch === "'" && !inD) inS = !inS;
        else if (!inD && !inS) {
          if (ch === ')') d++;
          else if (ch === '(') d--;
          else if (d === 0 && (ch === '+' || ch === '-')) {
            const before = s.slice(0, i).trimEnd();
            const prevCh = before.slice(-1);
            if (prevCh && !/[+\-*/^(<>=&,;]/.test(prevCh)) {
              return { left: s.slice(0, i).trim(), op: ch as '+' | '-', right: s.slice(i + 1).trim() };
            }
          }
        }
      }
      return null;
    };

    const splitAdd = splitTopLevelAdd(expr);
    if (splitAdd && (hasTopLevelColon(splitAdd.left) || hasTopLevelColon(splitAdd.right))) {
      const lArr = evalArrayOrScalar(splitAdd.left, currentSheet, visited, ctxRow, ctxCol);
      const rArr = evalArrayOrScalar(splitAdd.right, currentSheet, visited, ctxRow, ctxCol);
      const maxL = Math.max(lArr.length, rArr.length);
      const out: Scalar[] = [];
      for (let i = 0; i < maxL; i++) {
        const lv = toNumber(lArr.length === 1 ? lArr[0] : lArr[i] ?? 0);
        const rv = toNumber(rArr.length === 1 ? rArr[0] : rArr[i] ?? 0);
        out.push(splitAdd.op === '+' ? lv + rv : lv - rv);
      }
      return out;
    }

    const findCmpOpOutsideQuotes = (s: string): { left: string; op: string; right: string } | null => {
      let d = 0;
      let inD = false;
      let inS = false;
      const ops = ['<=', '>=', '<>', '=', '<', '>'];
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if (ch === '"' && !inS) inD = !inD;
        else if (ch === "'" && !inD) inS = !inS;
        else if (!inD && !inS) {
          if (ch === '(') d++;
          else if (ch === ')') d--;
          else if (d === 0) {
            for (const op of ops) {
              if (s.slice(i, i + op.length) === op) {
                return { left: s.slice(0, i).trim(), op, right: s.slice(i + op.length).trim() };
              }
            }
          }
        }
      }
      return null;
    };

    const cmpMatch = findCmpOpOutsideQuotes(expr);
    if (cmpMatch && (hasTopLevelColon(cmpMatch.left) || hasTopLevelColon(cmpMatch.right))) {
      const rangeSideIsLeft = hasTopLevelColon(cmpMatch.left);
      const rangeExpr = (rangeSideIsLeft ? cmpMatch.left : cmpMatch.right).trim();
      const scalarExpr = (rangeSideIsLeft ? cmpMatch.right : cmpMatch.left).trim();
      const rawOp = cmpMatch.op;
      const op = rangeSideIsLeft
        ? rawOp
        : rawOp === '<'
        ? '>'
        : rawOp === '>'
        ? '<'
        : rawOp === '<='
        ? '>='
        : rawOp === '>='
        ? '<='
        : rawOp;
      const rightVal = evalExpression(scalarExpr, currentSheet, visited, ctxRow, ctxCol);
      let leftArr: Scalar[] = [];
      if (isRangeLiteral(rangeExpr) || definedNames.has(rangeExpr.toUpperCase())) {
        leftArr = expandRange(rangeExpr, currentSheet, visited);
      } else {
        const fnM = rangeExpr.match(/^([A-Za-zÀ-ÿ0-9_.]+)\s*\((.*)\)$/s);
        if (fnM && /^(LEFT|ESQUERDA|RIGHT|DIREITA|TRIM|ARRUMAR|UPPER|MAIÚSCULA|LOWER|MINÚSCULA|N)$/i.test(fnM[1])) {
          const fnArgs = splitTopLevelArgs(fnM[2]);
          const baseRange =
            isRangeLiteral(fnArgs[0] ?? '') || definedNames.has((fnArgs[0] ?? '').toUpperCase())
              ? expandRange(fnArgs[0], currentSheet, visited)
              : [];
          const nArg = fnArgs[1] ? Math.floor(toNumber(evalExpression(fnArgs[1], currentSheet, visited, ctxRow, ctxCol))) : 1;
          const upFn = fnM[1].toUpperCase();
          leftArr = baseRange.map((v) => {
            if (upFn === 'N') return toNumber(v);
            const s = v === null ? '' : String(v);
            if (upFn === 'LEFT' || upFn === 'ESQUERDA') return s.slice(0, nArg);
            if (upFn === 'RIGHT' || upFn === 'DIREITA') return nArg === 0 ? '' : s.slice(-nArg);
            if (upFn === 'TRIM' || upFn === 'ARRUMAR') return s.trim();
            if (upFn === 'UPPER' || upFn === 'MAIÚSCULA') return s.toUpperCase();
            return s.toLowerCase();
          });
        }
      }
      if (leftArr.length > 0) {
        return leftArr.map((v) => {
          if (op === '=') return matchesCriteria(v, rightVal) ? 1 : 0;
          if (op === '<>') return !matchesCriteria(v, rightVal) ? 1 : 0;
          const l = toNumber(v);
          const r = toNumber(rightVal);
          if (op === '<') return l < r ? 1 : 0;
          if (op === '<=') return l <= r ? 1 : 0;
          if (op === '>') return l > r ? 1 : 0;
          return l >= r ? 1 : 0;
        });
      }
    }
    if (isRangeLiteral(expr) || definedNames.has(expr.toUpperCase())) {
      const vals = expandRange(expr, currentSheet, visited);
      return doubleNeg ? vals.map((v) => toNumber(v)) : vals;
    }
    return [evalExpression(expr, currentSheet, visited, ctxRow, ctxCol)];
  };

  const resolveDynamicRange = (
    expr: string,
    currentSheet: string,
    visited: Set<string>,
    ctxRow: number,
    ctxCol: number
  ): Scalar[] | null => {
    const trimmed = expr.trim();
    if (isRangeLiteral(trimmed) || definedNames.has(trimmed.toUpperCase())) {
      return expandRange(trimmed, currentSheet, visited);
    }
    const fnMatch = trimmed.match(/^([A-Za-zÀ-ÿ0-9_.]+)\s*\((.*)\)$/s);
    if (!fnMatch) return null;
    const fn = fnMatch[1].replace(/^_xlfn\./i, '').toUpperCase();
    const args = splitTopLevelArgs(fnMatch[2]);

    if (fn === 'INDIRECT' || fn === 'INDIRETO') {
      const refStr = String(evalExpression(args[0] ?? '', currentSheet, visited, ctxRow, ctxCol) ?? '').trim();
      if (!refStr) return null;
      return isRangeLiteral(refStr) || definedNames.has(refStr.toUpperCase())
        ? expandRange(refStr, currentSheet, visited)
        : [evalExpression(refStr, currentSheet, visited, ctxRow, ctxCol)];
    }

    if (fn === 'OFFSET' || fn === 'DESLOC') {
      if (args.length < 3) return null;
      const baseBounds = getRangeBounds(args[0], currentSheet);
      if (!baseBounds) return null;
      const rowOff = Math.trunc(toNumber(evalExpression(args[1], currentSheet, visited, ctxRow, ctxCol)));
      const colOff = Math.trunc(toNumber(evalExpression(args[2], currentSheet, visited, ctxRow, ctxCol)));
      const height = args[3]
        ? Math.max(1, Math.trunc(toNumber(evalExpression(args[3], currentSheet, visited, ctxRow, ctxCol))))
        : baseBounds.rMax - baseBounds.rMin + 1;
      const width = args[4]
        ? Math.max(1, Math.trunc(toNumber(evalExpression(args[4], currentSheet, visited, ctxRow, ctxCol))))
        : baseBounds.cMax - baseBounds.cMin + 1;

      const rStart = baseBounds.rMin + rowOff;
      const cStart = baseBounds.cMin + colOff;
      if (rStart < 0 || cStart < 0) return null;
      const vals: Scalar[] = [];
      for (let r = rStart; r < rStart + Math.min(height, 2000); r++) {
        for (let c = cStart; c < cStart + Math.min(width, 40); c++) {
          vals.push(getCellValue(baseBounds.sheet, r, c, visited));
        }
      }
      return vals;
    }

    return null;
  };

  const evalFunction = (
    rawName: string,
    argStr: string,
    currentSheet: string,
    visited: Set<string>,
    ctxRow: number,
    ctxCol: number,
    locals?: Map<string, Scalar>
  ): Scalar => {
    const fn = rawName.replace(/^_xlfn\.(_xlws\.)?/i, '').toUpperCase();
    const args = splitTopLevelArgs(argStr);

    const evalArg = (expr: string) =>
      evalExpression(expr, currentSheet, visited, ctxRow, ctxCol, locals);

    if (fn === 'LET') {
      if (args.length < 3) return null;
      const nextLocals = new Map<string, Scalar>(locals);
      for (let i = 0; i + 1 < args.length - 1; i += 2) {
        const varName = args[i].trim().toUpperCase();
        const varVal = evalExpression(args[i + 1], currentSheet, visited, ctxRow, ctxCol, nextLocals);
        nextLocals.set(varName, varVal);
      }
      return evalExpression(args[args.length - 1], currentSheet, visited, ctxRow, ctxCol, nextLocals);
    }

    if (fn === 'SUM' || fn === 'SOMA') {
      let total = 0;
      for (const arg of args) {
        const dyn = resolveDynamicRange(arg, currentSheet, visited, ctxRow, ctxCol);
        if (dyn) {
          for (const v of dyn) total += toNumber(v);
        } else {
          total += toNumber(evalArg(arg));
        }
      }
      return total;
    }

    if (fn === 'SUBTOTAL' || fn === 'AGGREGATE' || fn === 'AGREGAR') {
      if (args.length < 2) return 0;
      const fnCode = toNumber(evalArg(args[0])) % 100;
      const startIdx = fn === 'AGGREGATE' || fn === 'AGREGAR' ? 2 : 1;
      const allVals = args.slice(startIdx).flatMap((a) => {
        const dyn = resolveDynamicRange(a, currentSheet, visited, ctxRow, ctxCol);
        return dyn ?? [evalArg(a)];
      });
      if (fnCode === 9) {
        return allVals.reduce<number>((sum, v) => sum + toNumber(v), 0);
      }
      if (fnCode === 1) {
        const nums = allVals.filter(isNumericScalar).map(toNumber);
        return nums.length > 0 ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
      }
      if (fnCode === 2) return allVals.filter(isNumericScalar).length;
      if (fnCode === 3) return allVals.filter((v) => v !== null && v !== '').length;
      if (fnCode === 4) {
        const nums = allVals.filter(isNumericScalar).map(toNumber);
        return nums.length > 0 ? Math.max(...nums) : 0;
      }
      if (fnCode === 5) {
        const nums = allVals.filter(isNumericScalar).map(toNumber);
        return nums.length > 0 ? Math.min(...nums) : 0;
      }
      return allVals.reduce<number>((sum, v) => sum + toNumber(v), 0);
    }

    if (fn === 'SUMPRODUCT' || fn === 'SOMARPRODUTO') {
      if (args.length === 0) return 0;
      const factorsList =
        args.length === 1 ? splitTopLevelMul(args[0]) : args;
      const arrays = factorsList.map((a) =>
        evalArrayOrScalar(a, currentSheet, visited, ctxRow, ctxCol)
      );
      const len = Math.max(...arrays.map((a) => a.length), 0);
      let total = 0;
      for (let i = 0; i < len; i++) {
        let prod = 1;
        for (const arr of arrays) {
          const val = arr.length === 1 ? arr[0] : arr[i] ?? 0;
          prod *= toNumber(val);
        }
        total += prod;
      }
      return total;
    }

    if (fn === 'AVERAGE' || fn === 'MEDIA' || fn === 'MÉDIA') {
      const nums: number[] = [];
      for (const arg of args) {
        const dyn = resolveDynamicRange(arg, currentSheet, visited, ctxRow, ctxCol);
        if (dyn) {
          for (const v of dyn) {
            if (isNumericScalar(v)) nums.push(toNumber(v));
          }
        } else {
          const v = evalArg(arg);
          if (isNumericScalar(v)) nums.push(toNumber(v));
        }
      }
      return nums.length > 0 ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
    }

    if (fn === 'COUNT' || fn === 'CONT.NÚM' || fn === 'CONT.NUM') {
      let count = 0;
      for (const arg of args) {
        const dyn = resolveDynamicRange(arg, currentSheet, visited, ctxRow, ctxCol);
        if (dyn) {
          count += dyn.filter(isNumericScalar).length;
        } else if (isNumericScalar(evalArg(arg))) {
          count++;
        }
      }
      return count;
    }

    if (fn === 'COUNTA' || fn === 'CONT.VALORES') {
      let count = 0;
      for (const arg of args) {
        const dyn = resolveDynamicRange(arg, currentSheet, visited, ctxRow, ctxCol);
        if (dyn) {
          count += dyn.filter((v) => v !== null && String(v) !== '').length;
        } else {
          const v = evalArg(arg);
          if (v !== null && String(v) !== '') count++;
        }
      }
      return count;
    }

    if (fn === 'COUNTBLANK' || fn === 'CONTAR.VAZIO') {
      let count = 0;
      for (const arg of args) {
        const dyn = resolveDynamicRange(arg, currentSheet, visited, ctxRow, ctxCol);
        if (dyn) {
          count += dyn.filter((v) => v === null || String(v) === '').length;
        }
      }
      return count;
    }

    if (fn === 'SUMIF' || fn === 'SOMASE') {
      if (args.length < 2) return 0;
      const critRange =
        resolveDynamicRange(args[0], currentSheet, visited, ctxRow, ctxCol) ??
        expandRange(args[0], currentSheet, visited);
      const criteria = evalArg(args[1]);
      const sumRange = args[2]
        ? resolveDynamicRange(args[2], currentSheet, visited, ctxRow, ctxCol) ??
          expandRange(args[2], currentSheet, visited)
        : critRange;
      let total = 0;
      for (let i = 0; i < critRange.length; i++) {
        if (matchesCriteria(critRange[i], criteria)) {
          total += toNumber(sumRange[i] ?? 0);
        }
      }
      return total;
    }

    if (fn === 'SUMIFS' || fn === 'SOMASES') {
      if (args.length < 3) return 0;
      const sumRange =
        resolveDynamicRange(args[0], currentSheet, visited, ctxRow, ctxCol) ??
        expandRange(args[0], currentSheet, visited);
      const pairs: { range: Scalar[]; criteria: Scalar }[] = [];
      for (let i = 1; i + 1 < args.length; i += 2) {
        pairs.push({
          range:
            resolveDynamicRange(args[i], currentSheet, visited, ctxRow, ctxCol) ??
            expandRange(args[i], currentSheet, visited),
          criteria: evalArg(args[i + 1]),
        });
      }
      let total = 0;
      for (let idx = 0; idx < sumRange.length; idx++) {
        if (pairs.every((p) => matchesCriteria(p.range[idx] ?? null, p.criteria))) {
          total += toNumber(sumRange[idx] ?? 0);
        }
      }
      return total;
    }

    if (fn === 'COUNTIF' || fn === 'CONT.SE') {
      if (args.length < 2) return 0;
      const critRange =
        resolveDynamicRange(args[0], currentSheet, visited, ctxRow, ctxCol) ??
        expandRange(args[0], currentSheet, visited);
      const criteria = evalArg(args[1]);
      let count = 0;
      for (const v of critRange) {
        if (matchesCriteria(v, criteria)) count++;
      }
      return count;
    }

    if (fn === 'COUNTIFS' || fn === 'CONT.SES') {
      if (args.length < 2) return 0;
      const pairs: { range: Scalar[]; criteria: Scalar }[] = [];
      for (let i = 0; i + 1 < args.length; i += 2) {
        pairs.push({
          range:
            resolveDynamicRange(args[i], currentSheet, visited, ctxRow, ctxCol) ??
            expandRange(args[i], currentSheet, visited),
          criteria: evalArg(args[i + 1]),
        });
      }
      const len = pairs[0]?.range.length ?? 0;
      let count = 0;
      for (let idx = 0; idx < len; idx++) {
        if (pairs.every((p) => matchesCriteria(p.range[idx] ?? null, p.criteria))) {
          count++;
        }
      }
      return count;
    }

    if (fn === 'VLOOKUP' || fn === 'PROCV') {
      if (args.length < 3) return null;
      const lookupVal = evalArg(args[0]);
      const table = expandRange2D(args[1], currentSheet, visited);
      const colIndex = Math.floor(toNumber(evalArg(args[2])));
      if (colIndex < 1) return null;
      for (const row of table) {
        if (matchesCriteria(row[0] ?? null, lookupVal)) {
          return row[colIndex - 1] ?? null;
        }
      }
      return null;
    }

    if (fn === 'HLOOKUP' || fn === 'PROCH') {
      if (args.length < 3) return null;
      const lookupVal = evalArg(args[0]);
      const table = expandRange2D(args[1], currentSheet, visited);
      const rowIndex = Math.floor(toNumber(evalArg(args[2])));
      if (rowIndex < 1 || !table[0]) return null;
      for (let c = 0; c < table[0].length; c++) {
        if (matchesCriteria(table[0][c] ?? null, lookupVal)) {
          return table[rowIndex - 1]?.[c] ?? null;
        }
      }
      return null;
    }

    if (fn === 'XLOOKUP' || fn === 'PROCX') {
      if (args.length < 3) return null;
      const lookupVal = evalArg(args[0]);
      const lookupArr = expandRange(args[1], currentSheet, visited);
      const returnArr = expandRange(args[2], currentSheet, visited);
      const ifNotFound = args[3] ? evalArg(args[3]) : null;
      for (let i = 0; i < lookupArr.length; i++) {
        if (matchesCriteria(lookupArr[i], lookupVal)) {
          return returnArr[i] ?? null;
        }
      }
      return ifNotFound;
    }

    if (fn === 'LOOKUP' || fn === 'PROC') {
      if (args.length < 2) return null;
      const lookupVal = evalArg(args[0]);
      const vec1 = expandRange(args[1], currentSheet, visited);
      const vec2 = args[2] ? expandRange(args[2], currentSheet, visited) : vec1;
      for (let i = 0; i < vec1.length; i++) {
        if (matchesCriteria(vec1[i], lookupVal)) {
          return vec2[i] ?? null;
        }
      }
      return null;
    }

    if (fn === 'MATCH' || fn === 'CORRESP') {
      if (args.length < 2) return null;
      const lookupVal = evalArg(args[0]);
      const arr = expandRange(args[1], currentSheet, visited);
      for (let i = 0; i < arr.length; i++) {
        if (matchesCriteria(arr[i], lookupVal)) {
          return i + 1;
        }
      }
      return null;
    }

    if (fn === 'INDEX' || fn === 'ÍNDICE' || fn === 'INDICE') {
      if (args.length < 2) return null;
      const table = expandRange2D(args[0], currentSheet, visited);
      const rowNum = Math.floor(toNumber(evalArg(args[1])));
      const colNum = args[2] !== undefined ? Math.floor(toNumber(evalArg(args[2]))) : 1;
      if (rowNum === 0 && colNum > 0) {
        return table[0]?.[colNum - 1] ?? null;
      }
      return table[Math.max(0, rowNum - 1)]?.[Math.max(0, colNum - 1)] ?? null;
    }

    if (fn === 'CHOOSE' || fn === 'ESCOLHER') {
      if (args.length < 2) return null;
      const idx = Math.floor(toNumber(evalArg(args[0])));
      return args[idx] !== undefined ? evalArg(args[idx]) : null;
    }

    if (fn === 'IF' || fn === 'SE') {
      if (args.length < 2) return null;
      const cond = evalArg(args[0]);
      if (toTruthy(cond)) return evalArg(args[1]);
      return args[2] !== undefined ? evalArg(args[2]) : false;
    }

    if (fn === 'IFS') {
      for (let i = 0; i + 1 < args.length; i += 2) {
        if (toTruthy(evalArg(args[i]))) {
          return evalArg(args[i + 1]);
        }
      }
      return null;
    }

    if (fn === 'IFERROR' || fn === 'SEERRO' || fn === 'SE.ERRO' || fn === 'IFNA' || fn === 'SENÃODISP') {
      if (args.length < 2) return null;
      try {
        const val = evalArg(args[0]);
        if (
          (typeof val === 'number' && !Number.isFinite(val)) ||
          (typeof val === 'string' && /^#(N\/A|VALUE!|REF!|DIV\/0!|NUM!|NAME\?|NULL!)/i.test(val))
        ) {
          return evalArg(args[1]);
        }
        return val;
      } catch {
        return evalArg(args[1]);
      }
    }

    if (fn === 'N') {
      const v = evalArg(args[0] ?? '0');
      if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
      if (typeof v === 'boolean') return v ? 1 : 0;
      return isNumericScalar(v) ? toNumber(v) : 0;
    }

    if (fn === 'VALUE' || fn === 'VALOR') {
      return toNumber(evalArg(args[0] ?? '0'));
    }

    if (fn === 'ABS') {
      return Math.abs(toNumber(evalArg(args[0] ?? '0')));
    }

    if (fn === 'INT' || fn === 'TRUNC' || fn === 'TRUNCAR') {
      return Math.trunc(toNumber(evalArg(args[0] ?? '0')));
    }

    if (fn === 'SIGN' || fn === 'SINAL') {
      return Math.sign(toNumber(evalArg(args[0] ?? '0')));
    }

    if (fn === 'MOD') {
      const a = toNumber(evalArg(args[0] ?? '0'));
      const b = toNumber(evalArg(args[1] ?? '1'));
      return b === 0 ? 0 : ((a % b) + b) % b;
    }

    if (fn === 'POWER' || fn === 'POTÊNCIA' || fn === 'POTENCIA') {
      return Math.pow(toNumber(evalArg(args[0] ?? '0')), toNumber(evalArg(args[1] ?? '1')));
    }

    if (fn === 'SQRT' || fn === 'RAIZ') {
      return Math.sqrt(Math.max(0, toNumber(evalArg(args[0] ?? '0'))));
    }

    if (fn === 'ROUND' || fn === 'ARRED') {
      const val = toNumber(evalArg(args[0] ?? '0'));
      const digits = toNumber(evalArg(args[1] ?? '0'));
      const factor = Math.pow(10, digits);
      return Math.round(val * factor) / factor;
    }

    if (fn === 'ROUNDUP' || fn === 'ARREDONDAR.PARA.CIMA') {
      const val = toNumber(evalArg(args[0] ?? '0'));
      const digits = toNumber(evalArg(args[1] ?? '0'));
      const factor = Math.pow(10, digits);
      return (val >= 0 ? Math.ceil(val * factor) : Math.floor(val * factor)) / factor;
    }

    if (fn === 'ROUNDDOWN' || fn === 'ARREDONDAR.PARA.BAIXO') {
      const val = toNumber(evalArg(args[0] ?? '0'));
      const digits = toNumber(evalArg(args[1] ?? '0'));
      const factor = Math.pow(10, digits);
      return Math.trunc(val * factor) / factor;
    }

    if (fn === 'MIN' || fn === 'MÍNIMO' || fn === 'MINIMO') {
      const nums = args.flatMap((a) => {
        const dyn = resolveDynamicRange(a, currentSheet, visited, ctxRow, ctxCol);
        return dyn ? dyn.filter(isNumericScalar).map(toNumber) : [toNumber(evalArg(a))];
      });
      return nums.length > 0 ? Math.min(...nums) : 0;
    }

    if (fn === 'MAX' || fn === 'MÁXIMO' || fn === 'MAXIMO') {
      const nums = args.flatMap((a) => {
        const dyn = resolveDynamicRange(a, currentSheet, visited, ctxRow, ctxCol);
        return dyn ? dyn.filter(isNumericScalar).map(toNumber) : [toNumber(evalArg(a))];
      });
      return nums.length > 0 ? Math.max(...nums) : 0;
    }

    if (fn === 'AND' || fn === 'E') {
      return args.every((a) => toTruthy(evalArg(a)));
    }

    if (fn === 'OR' || fn === 'OU') {
      return args.some((a) => toTruthy(evalArg(a)));
    }

    if (fn === 'XOR') {
      return args.filter((a) => toTruthy(evalArg(a))).length % 2 === 1;
    }

    if (fn === 'NOT' || fn === 'NÃO' || fn === 'NAO') {
      return !toTruthy(evalArg(args[0] ?? '0'));
    }

    if (fn === 'ISNUMBER' || fn === 'ÉNÚM' || fn === 'ENUM') {
      return isNumericScalar(evalArg(args[0] ?? ''));
    }

    if (fn === 'ISTEXT' || fn === 'ÉTEXTO' || fn === 'ETEXTO') {
      const v = evalArg(args[0] ?? '');
      return typeof v === 'string' && !isNumericScalar(v);
    }

    if (fn === 'ISBLANK' || fn === 'ÉCÉL.VAZIA') {
      const v = evalArg(args[0] ?? '');
      return v === null || v === '';
    }

    if (fn === 'ISERROR' || fn === 'ÉERRO' || fn === 'EERRO' || fn === 'ISNA' || fn === 'ÉNÃODISP') {
      try {
        const v = evalArg(args[0] ?? '');
        if (typeof v === 'number' && !Number.isFinite(v)) return true;
        return typeof v === 'string' && /^#(N\/A|VALUE!|REF!|DIV\/0!|NUM!|NAME\?|NULL!)/i.test(v);
      } catch {
        return true;
      }
    }

    if (fn === 'ROW' || fn === 'LIN') {
      if (!args[0]) return ctxRow + 1;
      const b = getRangeBounds(args[0], currentSheet);
      return b ? b.rMin + 1 : ctxRow + 1;
    }

    if (fn === 'COLUMN' || fn === 'COL') {
      if (!args[0]) return ctxCol + 1;
      const b = getRangeBounds(args[0], currentSheet);
      return b ? b.cMin + 1 : ctxCol + 1;
    }

    if (fn === 'DATE' || fn === 'DATA') {
      const y = Math.trunc(toNumber(evalArg(args[0] ?? '2026')));
      const m = Math.trunc(toNumber(evalArg(args[1] ?? '1')));
      const d = Math.trunc(toNumber(evalArg(args[2] ?? '1')));
      return dateToExcelSerial(y, m, d);
    }

    if (fn === 'TODAY' || fn === 'HOJE') {
      const now = new Date();
      return dateToExcelSerial(now.getUTCFullYear(), now.getUTCMonth() + 1, now.getUTCDate());
    }

    if (fn === 'YEAR' || fn === 'ANO') {
      const v = evalArg(args[0] ?? '0');
      const serial = typeof v === 'number' ? v : parsePtBrDateToSerial(String(v ?? '')) ?? toNumber(v);
      return excelSerialToUtcDate(serial).getUTCFullYear();
    }

    if (fn === 'MONTH' || fn === 'MÊS' || fn === 'MES') {
      const v = evalArg(args[0] ?? '0');
      const serial = typeof v === 'number' ? v : parsePtBrDateToSerial(String(v ?? '')) ?? toNumber(v);
      return excelSerialToUtcDate(serial).getUTCMonth() + 1;
    }

    if (fn === 'DAY' || fn === 'DIA') {
      const v = evalArg(args[0] ?? '0');
      const serial = typeof v === 'number' ? v : parsePtBrDateToSerial(String(v ?? '')) ?? toNumber(v);
      return excelSerialToUtcDate(serial).getUTCDate();
    }

    if (fn === 'EOMONTH' || fn === 'FIMMÊS' || fn === 'FIMMES') {
      const v = evalArg(args[0] ?? '0');
      const serial = typeof v === 'number' ? v : parsePtBrDateToSerial(String(v ?? '')) ?? toNumber(v);
      const dt = excelSerialToUtcDate(serial);
      const months = Math.trunc(toNumber(evalArg(args[1] ?? '0')));
      return dateToExcelSerial(dt.getUTCFullYear(), dt.getUTCMonth() + 1 + months + 1, 0);
    }

    if (fn === 'EDATE' || fn === 'DATAM') {
      const v = evalArg(args[0] ?? '0');
      const serial = typeof v === 'number' ? v : parsePtBrDateToSerial(String(v ?? '')) ?? toNumber(v);
      const dt = excelSerialToUtcDate(serial);
      const months = Math.trunc(toNumber(evalArg(args[1] ?? '0')));
      return dateToExcelSerial(dt.getUTCFullYear(), dt.getUTCMonth() + 1 + months, dt.getUTCDate());
    }

    if (fn === 'LEFT' || fn === 'ESQUERDA') {
      const s = String(evalArg(args[0] ?? '') ?? '');
      const n = args[1] ? Math.max(0, Math.floor(toNumber(evalArg(args[1])))) : 1;
      return s.slice(0, n);
    }

    if (fn === 'RIGHT' || fn === 'DIREITA') {
      const s = String(evalArg(args[0] ?? '') ?? '');
      const n = args[1] ? Math.max(0, Math.floor(toNumber(evalArg(args[1])))) : 1;
      return n === 0 ? '' : s.slice(-n);
    }

    if (fn === 'MID' || fn === 'EXT.TEXTO') {
      const s = String(evalArg(args[0] ?? '') ?? '');
      const start = Math.max(1, Math.floor(toNumber(evalArg(args[1] ?? '1'))));
      const len = Math.max(0, Math.floor(toNumber(evalArg(args[2] ?? '0'))));
      return s.slice(start - 1, start - 1 + len);
    }

    if (fn === 'LEN' || fn === 'NÚM.CARACT') {
      return String(evalArg(args[0] ?? '') ?? '').length;
    }

    if (fn === 'TRIM' || fn === 'ARRUMAR') {
      return String(evalArg(args[0] ?? '') ?? '').trim();
    }

    if (fn === 'LOWER' || fn === 'MINÚSCULA' || fn === 'MINUSCULA') {
      return String(evalArg(args[0] ?? '') ?? '').toLowerCase();
    }

    if (fn === 'UPPER' || fn === 'MAIÚSCULA' || fn === 'MAIUSCULA') {
      return String(evalArg(args[0] ?? '') ?? '').toUpperCase();
    }

    if (fn === 'SUBSTITUTE' || fn === 'SUBSTITUIR') {
      const text = String(evalArg(args[0] ?? '') ?? '');
      const oldTxt = String(evalArg(args[1] ?? '') ?? '');
      const newTxt = String(evalArg(args[2] ?? '') ?? '');
      if (!oldTxt) return text;
      return text.split(oldTxt).join(newTxt);
    }

    if (fn === 'SEARCH' || fn === 'PROCURAR' || fn === 'FIND' || fn === 'LOCALIZAR') {
      const needle = String(evalArg(args[0] ?? '') ?? '');
      const haystack = String(evalArg(args[1] ?? '') ?? '');
      const startPos = args[2] ? Math.max(1, Math.floor(toNumber(evalArg(args[2])))) - 1 : 0;
      const caseInsensitive = fn === 'SEARCH' || fn === 'PROCURAR';
      const idx = caseInsensitive
        ? haystack.toLowerCase().indexOf(needle.toLowerCase(), startPos)
        : haystack.indexOf(needle, startPos);
      return idx === -1 ? '#VALUE!' : idx + 1;
    }

    if (fn === 'CONCAT' || fn === 'CONCATENATE' || fn === 'CONCATENAR') {
      return args.map((a) => String(evalArg(a) ?? '')).join('');
    }

    if (fn === 'TEXTJOIN' || fn === 'UNIRTEXTO') {
      if (args.length < 3) return '';
      const delim = String(evalArg(args[0]) ?? '');
      const ignoreEmpty = toTruthy(evalArg(args[1]));
      const vals = args.slice(2).flatMap((a) => {
        const dyn = resolveDynamicRange(a, currentSheet, visited, ctxRow, ctxCol);
        return dyn ?? [evalArg(a)];
      });
      const strs = vals.map((v) => (v === null ? '' : String(v)));
      return (ignoreEmpty ? strs.filter((s) => s !== '') : strs).join(delim);
    }

    if (fn === 'TEXT' || fn === 'TEXTO') {
      const v = evalArg(args[0] ?? '');
      if (isNumericScalar(v)) {
        const fmt = String(evalArg(args[1] ?? '') ?? '');
        const n = toNumber(v);
        if (fmt.includes('%')) {
          return `${(n * 100).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 })}%`;
        }
        return n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      }
      return v === null ? '' : String(v);
    }

    if (fn === 'OFFSET' || fn === 'DESLOC' || fn === 'INDIRECT' || fn === 'INDIRETO') {
      const dyn = resolveDynamicRange(`${fn}(${argStr})`, currentSheet, visited, ctxRow, ctxCol);
      return dyn && dyn.length > 0 ? dyn[0] ?? null : null;
    }

    if (fn === 'SWITCH' || fn === 'PARÂMETRO' || fn === 'PARAMETRO') {
      if (args.length < 3) return null;
      const target = evalArg(args[0]);
      for (let i = 1; i + 1 < args.length; i += 2) {
        if (matchesCriteria(target, evalArg(args[i]))) {
          return evalArg(args[i + 1]);
        }
      }
      return args.length % 2 === 0 ? evalArg(args[args.length - 1]) : null;
    }

    if (fn === 'AVERAGEIF' || fn === 'MÉDIASE' || fn === 'MEDIASE') {
      if (args.length < 2) return 0;
      const critRange =
        resolveDynamicRange(args[0], currentSheet, visited, ctxRow, ctxCol) ??
        expandRange(args[0], currentSheet, visited);
      const criteria = evalArg(args[1]);
      const avgRange = args[2]
        ? resolveDynamicRange(args[2], currentSheet, visited, ctxRow, ctxCol) ??
          expandRange(args[2], currentSheet, visited)
        : critRange;
      const nums: number[] = [];
      for (let i = 0; i < critRange.length; i++) {
        if (matchesCriteria(critRange[i], criteria) && isNumericScalar(avgRange[i] ?? null)) {
          nums.push(toNumber(avgRange[i] ?? 0));
        }
      }
      return nums.length > 0 ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
    }

    if (fn === 'MAXIFS' || fn === 'MÁXIMOSES' || fn === 'MAXSES') {
      if (args.length < 3) return 0;
      const targetRange =
        resolveDynamicRange(args[0], currentSheet, visited, ctxRow, ctxCol) ??
        expandRange(args[0], currentSheet, visited);
      const pairs: { range: Scalar[]; criteria: Scalar }[] = [];
      for (let i = 1; i + 1 < args.length; i += 2) {
        pairs.push({
          range:
            resolveDynamicRange(args[i], currentSheet, visited, ctxRow, ctxCol) ??
            expandRange(args[i], currentSheet, visited),
          criteria: evalArg(args[i + 1]),
        });
      }
      const nums: number[] = [];
      for (let idx = 0; idx < targetRange.length; idx++) {
        if (
          pairs.every((p) => matchesCriteria(p.range[idx] ?? null, p.criteria)) &&
          isNumericScalar(targetRange[idx] ?? null)
        ) {
          nums.push(toNumber(targetRange[idx] ?? 0));
        }
      }
      return nums.length > 0 ? Math.max(...nums) : 0;
    }

    if (fn === 'MINIFS' || fn === 'MÍNIMOSES' || fn === 'MINSES') {
      if (args.length < 3) return 0;
      const targetRange =
        resolveDynamicRange(args[0], currentSheet, visited, ctxRow, ctxCol) ??
        expandRange(args[0], currentSheet, visited);
      const pairs: { range: Scalar[]; criteria: Scalar }[] = [];
      for (let i = 1; i + 1 < args.length; i += 2) {
        pairs.push({
          range:
            resolveDynamicRange(args[i], currentSheet, visited, ctxRow, ctxCol) ??
            expandRange(args[i], currentSheet, visited),
          criteria: evalArg(args[i + 1]),
        });
      }
      const nums: number[] = [];
      for (let idx = 0; idx < targetRange.length; idx++) {
        if (
          pairs.every((p) => matchesCriteria(p.range[idx] ?? null, p.criteria)) &&
          isNumericScalar(targetRange[idx] ?? null)
        ) {
          nums.push(toNumber(targetRange[idx] ?? 0));
        }
      }
      return nums.length > 0 ? Math.min(...nums) : 0;
    }

    return null;
  };

  const evalExpression = (
    rawExpr: string,
    currentSheet: string,
    visited: Set<string>,
    ctxRow = 0,
    ctxCol = 0,
    locals?: Map<string, Scalar>
  ): Scalar => {
    let expr = stripAtOutsideQuotes(rawExpr.replace(/[\r\n]+/g, ' ').trim());
    if (expr.startsWith('{') && expr.endsWith('}')) expr = expr.slice(1, -1).trim();
    if (expr.startsWith('=')) expr = expr.slice(1).trim();
    if (!expr) return null;

    if (locals && /^[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_]*$/.test(expr)) {
      const localKey = expr.toUpperCase();
      if (locals.has(localKey)) return locals.get(localKey) ?? null;
    }

    if (/^"([^"]|"")*"$/.test(expr)) {
      return expr.slice(1, -1).replace(/""/g, '"');
    }

    if (/^(TRUE|VERDADEIRO)$/i.test(expr)) return true;
    if (/^(FALSE|FALSO)$/i.test(expr)) return false;

    if (/^-?\d+(\.\d+)?(e[+-]?\d+)?$/i.test(expr)) {
      return Number(expr);
    }

    if (/^-?\d+(\.\d+)?%$/.test(expr)) {
      return Number(expr.slice(0, -1)) / 100;
    }

    if (expr.startsWith('(') && expr.endsWith(')')) {
      let depth = 0;
      let wrapsWhole = true;
      let inDouble = false;
      let inSingle = false;
      for (let i = 0; i < expr.length - 1; i++) {
        const ch = expr[i];
        if (ch === '"' && !inSingle) inDouble = !inDouble;
        else if (ch === "'" && !inDouble) inSingle = !inSingle;
        if (!inDouble && !inSingle) {
          if (ch === '(') depth++;
          else if (ch === ')') depth--;
          if (depth === 0) {
            wrapsWhole = false;
            break;
          }
        }
      }
      if (wrapsWhole) {
        return evalExpression(expr.slice(1, -1), currentSheet, visited, ctxRow, ctxCol, locals);
      }
    }

    const findTopLevelOp = (ops: string[]): { idx: number; op: string } | null => {
      let depth = 0;
      let inDouble = false;
      let inSingle = false;
      for (let i = expr.length - 1; i >= 0; i--) {
        const ch = expr[i];
        if (ch === '"' && !inSingle) {
          inDouble = !inDouble;
          continue;
        }
        if (ch === "'" && !inDouble) {
          inSingle = !inSingle;
          continue;
        }
        if (inDouble || inSingle) continue;
        if (ch === ')') depth++;
        else if (ch === '(') depth--;
        if (depth !== 0) continue;

        for (const op of ops) {
          const start = i - op.length + 1;
          if (start >= 0 && expr.slice(start, i + 1) === op) {
            if (op === '+' || op === '-') {
              const beforeTrimmed = expr.slice(0, start).trimEnd();
              const prevChar = beforeTrimmed.slice(-1);
              if (!prevChar || /[+\-*/^(<>=&,;]/.test(prevChar)) {
                continue;
              }
              // Skip scientific notation like 1.5e-4 or 1E+6
              if (
                beforeTrimmed === expr.slice(0, start) &&
                /[eE]$/.test(beforeTrimmed) &&
                /\d[eE]$/.test(beforeTrimmed)
              ) {
                continue;
              }
            }
            return { idx: start, op };
          }
        }
      }
      return null;
    };

    const cmpMatch = findTopLevelOp(['<=', '>=', '<>', '=', '<', '>']);
    if (cmpMatch) {
      const left = evalExpression(expr.slice(0, cmpMatch.idx), currentSheet, visited, ctxRow, ctxCol, locals);
      const right = evalExpression(
        expr.slice(cmpMatch.idx + cmpMatch.op.length),
        currentSheet,
        visited,
        ctxRow,
        ctxCol,
        locals
      );
      if (cmpMatch.op === '=') return matchesCriteria(left, right);
      if (cmpMatch.op === '<>') return !matchesCriteria(left, right);
      const lNum = toNumber(left);
      const rNum = toNumber(right);
      if (cmpMatch.op === '<') return lNum < rNum;
      if (cmpMatch.op === '<=') return lNum <= rNum;
      if (cmpMatch.op === '>') return lNum > rNum;
      if (cmpMatch.op === '>=') return lNum >= rNum;
    }

    const concatMatch = findTopLevelOp(['&']);
    if (concatMatch) {
      const left = evalExpression(expr.slice(0, concatMatch.idx), currentSheet, visited, ctxRow, ctxCol, locals);
      const right = evalExpression(
        expr.slice(concatMatch.idx + 1),
        currentSheet,
        visited,
        ctxRow,
        ctxCol,
        locals
      );
      return `${left ?? ''}${right ?? ''}`;
    }

    const addMatch = findTopLevelOp(['+', '-']);
    if (addMatch) {
      const left = evalExpression(expr.slice(0, addMatch.idx), currentSheet, visited, ctxRow, ctxCol, locals);
      const right = evalExpression(
        expr.slice(addMatch.idx + 1),
        currentSheet,
        visited,
        ctxRow,
        ctxCol,
        locals
      );
      return addMatch.op === '+' ? toNumber(left) + toNumber(right) : toNumber(left) - toNumber(right);
    }

    const mulMatch = findTopLevelOp(['*', '/']);
    if (mulMatch) {
      const left = evalExpression(expr.slice(0, mulMatch.idx), currentSheet, visited, ctxRow, ctxCol, locals);
      const right = evalExpression(
        expr.slice(mulMatch.idx + 1),
        currentSheet,
        visited,
        ctxRow,
        ctxCol,
        locals
      );
      const rNum = toNumber(right);
      if (mulMatch.op === '*') return toNumber(left) * rNum;
      return rNum === 0 ? 0 : toNumber(left) / rNum;
    }

    const powMatch = findTopLevelOp(['^']);
    if (powMatch) {
      const left = evalExpression(expr.slice(0, powMatch.idx), currentSheet, visited, ctxRow, ctxCol, locals);
      const right = evalExpression(
        expr.slice(powMatch.idx + 1),
        currentSheet,
        visited,
        ctxRow,
        ctxCol,
        locals
      );
      return Math.pow(toNumber(left), toNumber(right));
    }

    if (expr.startsWith('+')) {
      return evalExpression(expr.slice(1), currentSheet, visited, ctxRow, ctxCol, locals);
    }
    if (expr.startsWith('-')) {
      return -toNumber(evalExpression(expr.slice(1), currentSheet, visited, ctxRow, ctxCol, locals));
    }

    const fnMatch = expr.match(/^([A-Za-zÀ-ÿ0-9_.]+)\s*\((.*)\)$/s);
    if (fnMatch) {
      return evalFunction(fnMatch[1], fnMatch[2], currentSheet, visited, ctxRow, ctxCol, locals);
    }

    let targetSheet = currentSheet;
    let cellPart = expr;
    const bangIdx = findTopLevelBangOutsideQuotes(expr);
    if (bangIdx !== -1) {
      targetSheet = resolveSheetName(expr.slice(0, bangIdx), currentSheet);
      cellPart = expr.slice(bangIdx + 1).trim();
    }
    const ref = parseCellRef(cellPart);
    if (ref) {
      return getCellValue(targetSheet, ref.row, ref.col, visited);
    }

    const defRef = definedNames.get(expr.toUpperCase());
    if (defRef && defRef.toUpperCase() !== expr.toUpperCase()) {
      return evalExpression(defRef, currentSheet, visited, ctxRow, ctxCol, locals);
    }

    return null;
  };

  for (const sheetName of workbook.SheetNames) {
    const ws = workbook.Sheets[sheetName];
    if (!ws || !ws['!ref']) continue;
    const range = XLSX.utils.decode_range(ws['!ref']);
    const rMax = Math.min(range.e.r, 2500);
    const cMax = Math.min(range.e.c, 50);
    for (let r = range.s.r; r <= rMax; r++) {
      for (let c = range.s.c; c <= cMax; c++) {
        const addr = XLSX.utils.encode_cell({ r, c });
        const cell = ws[addr] as XLSX.CellObject | undefined;
        if (
          cell &&
          cell.f &&
          (cell.v === undefined ||
            cell.v === null ||
            cell.v === '' ||
            cell.v === 0 ||
            cell.v === '-' ||
            cell.v === '—' ||
            cell.t === 'e')
        ) {
          getCellValue(sheetName, r, c, new Set());
        }
      }
    }
  }
}
