import api from './client'

// Auth
export const login    = (data) => api.post('/auth/login', data)
export const register = (data) => api.post('/auth/register', data)
export const logout   = ()     => api.post('/auth/logout')
export const me       = ()     => api.get('/auth/me')

// Locations
export const getLocations   = ()       => api.get('/locations')
export const getLocation    = (id)     => api.get(`/locations/${id}`)
export const createLocation = (data)   => api.post('/locations', data)
export const updateLocation = (id, d)  => api.put(`/locations/${id}`, d)
export const deleteLocation = (id)     => api.delete(`/locations/${id}`)

// Stations
export const getStations   = (locationId) => api.get('/stations', { params: { location_id: locationId } })
export const createStation = (data)       => api.post('/stations', data)
export const updateStation = (id, data)   => api.put(`/stations/${id}`, data)
export const deleteStation = (id)         => api.delete(`/stations/${id}`)

// Employees
export const getEmployees   = (locationId) => api.get('/employees', { params: { location_id: locationId } })
export const getEmployee    = (id)         => api.get(`/employees/${id}`)
export const createEmployee = (data)       => api.post('/employees', data)
export const updateEmployee = (id, data)   => api.put(`/employees/${id}`, data)
export const deleteEmployee = (id)         => api.delete(`/employees/${id}`)

// Clients
export const getClients    = (locationId)    => api.get('/clients', { params: { location_id: locationId } })
export const searchClients = (locationId, q) => api.get('/clients/search', { params: { location_id: locationId, q } })
export const getClient     = (id)            => api.get(`/clients/${id}`)
export const createClient  = (data)          => api.post('/clients', data)
export const updateClient  = (id, data)      => api.put(`/clients/${id}`, data)
export const deleteClient  = (id)            => api.delete(`/clients/${id}`)

// Services
export const getServices   = ()         => api.get('/services')
export const createService = (data)     => api.post('/services', data)
export const updateService = (id, data) => api.put(`/services/${id}`, data)
export const deleteService = (id)       => api.delete(`/services/${id}`)
export const toggleService = (id)       => api.post(`/services/${id}/toggle`)

// Appointments
export const getAppointments       = (locationId)       => api.get('/appointments', { params: { location_id: locationId } })
export const getAppointmentsByDate = (locationId, date) => api.get(`/appointments/date/${date}`, { params: { location_id: locationId } })
export const getAppointmentsByClient = (clientId)       => api.get(`/appointments/client/${clientId}`)
export const getAppointment        = (id)               => api.get(`/appointments/${id}`)
export const createAppointment     = (data)             => api.post('/appointments', data)
export const updateAppointment     = (id, data)         => api.put(`/appointments/${id}`, data)
export const confirmAppointment    = (id)               => api.post(`/appointments/${id}/confirm`)
export const startAppointment      = (id)               => api.post(`/appointments/${id}/start`)
export const completeAppointment   = (id)               => api.post(`/appointments/${id}/complete`)
export const cancelAppointment     = (id)               => api.post(`/appointments/${id}/cancel`)
export const noShowAppointment     = (id)               => api.post(`/appointments/${id}/no-show`)

// Waiting Queue
export const getQueue        = (locationId) => api.get('/waiting-queue', { params: { location_id: locationId } })
export const addToQueue      = (data)       => api.post('/waiting-queue', data)
export const assignSeat      = (id, data)   => api.post(`/waiting-queue/${id}/seat`, data)
export const callNext        = (stationId)  => api.post(`/waiting-queue/call-next/${stationId}`)
export const markServed      = (id)         => api.post(`/waiting-queue/${id}/served`)
export const markDone        = (id)         => api.post(`/waiting-queue/${id}/done`)
export const removeFromQueue = (id)         => api.delete(`/waiting-queue/${id}`)

// Products
export const getProducts   = ()         => api.get('/products')
export const getProduct    = (id)       => api.get(`/products/${id}`)
export const createProduct = (data)     => api.post('/products', data)
export const updateProduct = (id, data) => api.put(`/products/${id}`, data)
export const deleteProduct = (id)       => api.delete(`/products/${id}`)
export const updateStock   = (id, data) => api.post(`/products/${id}/stock`, data)

// Sales
export const getSales      = (locationId) => api.get('/sales', { params: { location_id: locationId } })
export const getSale       = (id)         => api.get(`/sales/${id}`)
export const createSale    = (data)       => api.post('/sales', data)
export const refundSale    = (id)         => api.post(`/sales/${id}/refund`)

// Invoices
export const getInvoices   = (locationId) => api.get('/invoices', { params: { location_id: locationId } })
export const getInvoice    = (id)         => api.get(`/invoices/${id}`)
export const createInvoice = (data)       => api.post('/invoices', data)
export const payInvoice    = (id, data)   => api.post(`/invoices/${id}/pay`, data)
export const voidInvoice   = (id)         => api.post(`/invoices/${id}/void`)

// Business Hours
export const getBusinessHours = (locationId) => api.get('/business-hours', { params: { location_id: locationId } })
export const setBusinessHours = (data)       => api.post('/business-hours', data)

// Closures
export const getClosures   = (locationId) => api.get('/closures', { params: { location_id: locationId } })
export const createClosure = (data)       => api.post('/closures', data)
export const deleteClosure = (id)         => api.delete(`/closures/${id}`)

// Absences
export const getAbsences    = (locationId, date) => api.get('/absences', { params: { location_id: locationId, date } })
export const createAbsence  = (data)             => api.post('/absences', data)
export const approveAbsence = (id, data)         => api.post(`/absences/${id}/approve`, data)
export const rejectAbsence  = (id)               => api.post(`/absences/${id}/reject`)
export const deleteAbsence  = (id)               => api.delete(`/absences/${id}`)

// Coverages
export const getCoverages   = (locationId, date) => api.get('/coverages', { params: { location_id: locationId, date } })
export const createCoverage = (data)             => api.post('/coverages', data)
export const assignCoverage = (id, data)         => api.post(`/coverages/${id}/assign`, data)
export const cancelCoverage = (id)               => api.post(`/coverages/${id}/cancel`)
