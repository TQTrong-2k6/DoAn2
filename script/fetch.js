export default async function getData(api, ...args){
    const result = await Promise.all(
        args.map(async (value) => {
            const res = await fetch(api + value);
            const data = await res.json()
            return {[value]: data};
        })
    );
    return Object.assign({}, ...result);
}

const jsonRequest = async (url, method, body) => {
    const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body)
    })
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
    return res.json()
}

const urlOf = (BASE_URL, api, id) =>
    `${String(BASE_URL).replace(/\/$/, '')}/${api}${id !== undefined ? `/${id}` : ''}`

export const addData    = (BASE_URL, api, data)     => jsonRequest(urlOf(BASE_URL, api), 'POST', data)
export const updateData = (BASE_URL, api, id, data) => jsonRequest(urlOf(BASE_URL, api, id), 'PUT', data)
export const patchData  = (BASE_URL, api, id, data) => jsonRequest(urlOf(BASE_URL, api, id), 'PATCH', data)
export const deleteData = (BASE_URL, api, id)       => jsonRequest(urlOf(BASE_URL, api, id), 'DELETE')