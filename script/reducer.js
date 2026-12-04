const actions = {
    addProducts(state, data) {
        return {...state, products: data};},
    setQuery(state, query) {
        return { ...state, query }
    },
    upsertProduct(state, product) {
        const list = state.products || []
        const same = p => String(p.id) === String(product.id)
        return {
            ...state,
            products: list.some(same) ? list.map(p => same(p) ? product : p) : [...list, product]
        }
    }
}

export default function reducer(state = {}, action, args) {
    if(actions[action]){
        return actions[action](state, ...args)
    }
    return state
}