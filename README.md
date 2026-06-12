# KeepSafe 🔐

Gestor de contraseñas local con **Clean Architecture** y **OOP**, en React + TypeScript.
Todo se cifra con **AES-256-GCM** (Web Crypto API) antes de tocar el disco: en
`localStorage` sólo vive un blob base64 imposible de leer sin la contraseña maestra.

## Cómo correrlo

```bash
npm install
npm run dev      # abre en http://localhost:5173
npm test         # corre los tests de la capa de cifrado (14 tests)
npm run build    # type-check estricto + build de producción
```

## Arquitectura

```
src/
├── domain/                  # Núcleo: sin dependencias externas, ni de React
│   ├── entities/
│   │   ├── Password.ts      # PasswordEntry: invariantes, fortaleza, update()
│   │   ├── User.ts          # Dueño de la bóveda
│   │   └── Vault.ts         # Raíz de agregado: contiene User + entradas
│   ├── repositories/
│   │   └── VaultRepository.ts   # Puerto: sólo conoce blobs CIFRADOS
│   ├── services/
│   │   └── CryptoService.ts     # Puerto de cifrado (interface)
│   └── errors/DomainErrors.ts
│
├── application/             # Casos de uso: orquestan dominio + puertos
│   ├── session/VaultSession.ts  # Bóveda en claro SÓLO en memoria
│   └── use-cases/
│       ├── InitializeVault.ts   UnlockVault.ts   LockVault.ts
│       ├── AddPassword.ts       UpdatePassword.ts DeletePassword.ts
│       └── GeneratePassword.ts  # crypto.getRandomValues + rechazo (sin sesgo)
│
├── infrastructure/          # Adaptadores: implementan los puertos
│   ├── crypto/WebCryptoService.ts        # PBKDF2 + AES-256-GCM
│   └── storage/LocalStorageVaultRepository.ts
│
├── presentation/            # React: sólo habla con casos de uso vía useVault
│   ├── App.tsx  main.tsx  styles.css
│   ├── hooks/useVault.ts
│   └── components/ (UnlockScreen, VaultScreen, EntryCard, EntryForm,
│                    GeneratorPanel, SecretField, StrengthBadge, Keyhole)
│
└── container.ts             # Composition root: única conexión entre capas

tests/
└── WebCryptoService.test.ts # Suite de cifrado (Vitest)
```

**Regla de dependencias:** las flechas apuntan hacia adentro.
`presentation → application → domain`, e `infrastructure → domain` (implementa
sus interfaces). Domain no importa nada de afuera. La única excepción
consciente es `container.ts`, el composition root, que conoce todo para inyectar.

## Esquema de cifrado

| Componente | Elección | Por qué |
|---|---|---|
| KDF | PBKDF2 / SHA-256, **310.000 iteraciones** | Recomendación OWASP; hace caro el fuerza bruta |
| Cifrado | **AES-256-GCM** | Autenticado: detecta contraseña incorrecta y manipulación del blob |
| Salt | 16 bytes aleatorios, nuevo por cifrado | Mismo password → distinta clave en cada guardado |
| IV | 12 bytes aleatorios, nuevo por cifrado | GCM exige no reutilizar IV con la misma clave |
| Clave | `extractable: false` | El navegador nunca expone los bytes de la clave |

Al guardar, la bóveda completa se re-cifra con salt e IV nuevos. Al bloquear,
la bóveda en claro y la contraseña maestra se descartan de memoria.

## Tests (capa de cifrado)

```
✓ generateSalt: longitud correcta y no repetición
✓ deriveKey: AES-GCM de 256 bits, clave no extraíble
✓ encrypt: payload completo, sin texto plano, IV/salt únicos por operación
✓ decrypt: roundtrip exacto, unicode, falla con clave incorrecta,
           detecta ciphertext/IV/salt alterados (autenticación GCM)
✓ KDF determinista: misma clave + salt → claves funcionalmente equivalentes
```

Los tests usan 1.000 iteraciones de PBKDF2 (en vez de 310.000) para que la
suite corra en milisegundos: lo que se verifica es la corrección del esquema,
no el costo del KDF.

## Limitaciones conocidas

- `localStorage` es por-origen y sin sincronización: la bóveda vive en un solo navegador.
- No hay recuperación de contraseña maestra: si se pierde, los datos son irrecuperables (por diseño).
- Proyecto educativo: para uso real conviene auditoría externa, Argon2id y bloqueo automático por inactividad.
