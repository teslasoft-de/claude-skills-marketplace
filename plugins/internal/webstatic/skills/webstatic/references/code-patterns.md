# Code Patterns

Standard code patterns and conventions for the WebStatic framework.

## PHP: DatabaseObject Pattern

All entities extend `DatabaseObject` with stored procedure bindings:

```php
protected function _Load(&$procedureName, array &$paramsArray, array &$memberRefArray)
{
    parent::_Load(
        $procedureName = 'Domain_Query',
        $paramsArray += array($this->Name),
        $memberRefArray += array(&$this->Name)
    );
}
```

---

## TypeScript: Allman Brace Style

```typescript
export class SiteManager
{
    constructor()
    {
        // Opening braces on new line
    }
}
```

**CRITICAL:** All TypeScript code MUST use Allman brace style (opening brace on new line).

---

## TypeScript: Property Pattern

```typescript
private _Settings: AjaxSettings = <AjaxSettings>{};
get Settings(): JQueryAjaxSettings { return this._Settings; }
```

---

## TypeScript: Event Pattern (MulticastDelegate)

```typescript
private _Initialized = new MulticastDelegate<WidgetContainer, EventArgs>(this);
public get Initialized(): MulticastDelegate<...> { return this._Initialized; }
```

---

## File Banner Template

```typescript
/*
 This file and its contents are limited to the author only.
 See the file "LICENSE" for the full license governing this code.
 ----------------------------------------------------------------
    Project    : WebStatic - 0.8.9
    File       : <filename>
    Created    : YYYY-MM-DD HH:MM:SS +0200
    Updated    : YYYY-MM-DD HH:MM:SS +0200

    Author     : Christian Kusmanow <christian.kusmanow@teslasoft.de>
    Company    : Teslasoft
    Copyright  : (C) YYYY Teslasoft, Christian Kusmanow
*/
```

**IMPORTANT:** Preserve file banners when editing existing files.

---

## Namespace Conventions

- PHP: `WebStatic\Core`, `WebStatic\Common`, `WebStatic\Admin`
- TypeScript: `app/Core/`, `app/Common/`, `app/ViewModel/`

---

## Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| Classes | PascalCase | `SiteManager`, `WidgetContainer` |
| Properties | PascalCase | `Settings`, `Initialized` |
| Private fields | _PascalCase | `_Settings`, `_Initialized` |
| Methods | PascalCase | `Initialize()`, `Dock()` |
| Constants | UPPER_SNAKE | `ENVIRONMENT_DEVELOPMENT` |