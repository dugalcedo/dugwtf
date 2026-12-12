export type DugwtfServerErrorInit = {
    serverMessage: string
    clientMessage: string
    status?: number
    data?: any
}
export class DugwtfServerError extends Error {
    status: number
    serverMessage: string
    clientMessage: string
    data?: any

    constructor(init: DugwtfServerErrorInit) {
        super(init.serverMessage)
        this.serverMessage = init.serverMessage
        this.clientMessage = init.clientMessage
        this.status = init.status || 500;
        this.data = init.data;
    }

    get json() {
        return {
            message: this.clientMessage,
            data: this.data
        }
    }
}