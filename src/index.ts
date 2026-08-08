import { Hono } from 'hono'
import { cors } from 'hono/cors'

type Bindings = {
    DB: D1Database
}

// ---- Row shapes (as stored in D1) -------------------------------------------

interface PatientRow {
    id: string
    condition: string
    name: string
    address: string
    mobile: string
    email: string
    birthdate: string
    gender: string
    photo: string
    created_at: string
    updated_at: string
    v: number
}

interface TestRow {
    id: string
    patient_id: string
    type: string
    reading: string
    date: string
}

// ---- Response shapes (exactly what the Android app deserializes) ------------

interface TestModel {
    id: string
    type: string
    reading: string
    date: string
}

interface Patient {
    condition: string
    id: string
    name: string
    address: string
    mobile: string
    email: string
    birthdate: string
    gender: string
    photo: string
    tests: TestModel[]
}

function toTestModel(t: TestRow): TestModel {
    return { id: t.id, type: t.type, reading: t.reading, date: t.date }
}

function toPatient(p: PatientRow, tests: TestRow[]): Patient {
    return {
        condition: p.condition,
        id: p.id,
        name: p.name,
        address: p.address,
        mobile: p.mobile,
        email: p.email,
        birthdate: p.birthdate,
        gender: p.gender,
        photo: p.photo,
        tests: tests.map(toTestModel),
    }
}

// BaseWrapper<T> — { status: Int, message: String, data: T }
function wrap<T>(data: T, status = 200, message = 'success') {
    return { status, message, data }
}

const app = new Hono<{ Bindings: Bindings }>()

app.use('*', cors())

// Health check
app.get('/', (c) => c.json({ status: 200, message: 'Patient API is running', data: null }))

// GET /patients -> BaseWrapper<List<PatientResponse>>
app.get('/patients', async (c) => {
    const patients = await c.env.DB
        .prepare('SELECT * FROM patients ORDER BY created_at DESC')
        .all<PatientRow>()

    const tests = await c.env.DB
        .prepare('SELECT * FROM tests')
        .all<TestRow>()

    const testsByPatient = new Map<string, TestRow[]>()
    for (const t of tests.results) {
        const list = testsByPatient.get(t.patient_id) ?? []
        list.push(t)
        testsByPatient.set(t.patient_id, list)
    }

    const data = patients.results.map((p) => toPatient(p, testsByPatient.get(p.id) ?? []))
    return c.json(wrap(data))
})

// GET /patients/:id -> BaseWrapper<PatientResponse>
app.get('/patients/:id', async (c) => {
    const id = c.req.param('id')

    const patient = await c.env.DB
        .prepare('SELECT * FROM patients WHERE id = ?')
        .bind(id)
        .first<PatientRow>()

    if (!patient) {
        return c.json({ status: 404, message: 'Patient not found', data: null }, 404)
    }

    const tests = await c.env.DB
        .prepare('SELECT * FROM tests WHERE patient_id = ?')
        .bind(id)
        .all<TestRow>()

    return c.json(wrap(toPatient(patient, tests.results)))
})

// POST /patients -> AddPatientResponse (flat object, NOT wrapped)
app.post('/patients', async (c) => {
    let body: Partial<Record<string, unknown>>
    try {
        body = await c.req.json()
    } catch {
        return c.json({ status: 400, message: 'Invalid JSON body', data: null }, 400)
    }

    const name = String(body.name ?? '').trim()
    if (!name) {
        return c.json({ status: 400, message: 'Field "name" is required', data: null }, 400)
    }

    const address = String(body.address ?? '')
    const email = String(body.email ?? '')
    const birthdate = String(body.birthdate ?? '')
    const gender = String(body.gender ?? '')
    const mobile = String(body.mobile ?? '')

    const id = `p_${crypto.randomUUID()}`
    const condition = 'Stable'
    // PNG (not SVG) so Android's Coil can decode it without an extra SVG decoder.
    const photo = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0092FC&color=fff&format=png`
    const now = new Date().toISOString()

    await c.env.DB
        .prepare(
            `INSERT INTO patients (id, condition, name, address, mobile, email, birthdate, gender, photo, created_at, updated_at, v)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
        )
        .bind(id, condition, name, address, mobile, email, birthdate, gender, photo, now, now)
        .run()

    // Field names match AddPatientResponse exactly, including the "cratedAt" typo and "__v".
    return c.json(
        {
            condition,
            id,
            name,
            address,
            mobile,
            email,
            birthdate,
            gender,
            photo,
            cratedAt: now,
            updatedAt: now,
            __v: 0,
        },
        201
    )
})

// DELETE /patients/:id -> DeletePatientResponse ({ status: String, message: String })
app.delete('/patients/:id', async (c) => {
    const id = c.req.param('id')

    const existing = await c.env.DB
        .prepare('SELECT id FROM patients WHERE id = ?')
        .bind(id)
        .first<{ id: string }>()

    if (!existing) {
        return c.json({ status: 'error', message: 'Patient not found' }, 404)
    }

    await c.env.DB.prepare('DELETE FROM tests WHERE patient_id = ?').bind(id).run()
    await c.env.DB.prepare('DELETE FROM patients WHERE id = ?').bind(id).run()

    return c.json({ status: 'success', message: 'Patient deleted successfully' })
})

export default app