import axios from 'axios';
import { MessageDataType, ReceivedMessageDataType } from '../types/index';
import { 
    DreamFormDataType,
    DreamType,
    UserFormDataType,
    InterpretationFormDataType,
    InterpretationType,
    UserType,
    TokenType,
 } from '../types/index';

const baseURL = import.meta.env.VITE_API_URL || 'https://dreamzyapi.onrender.com';
const timeout = 90_000;
const userEndpoint:string = '/users'
const tokenEndpoint:string = '/token'
const userDreamsEndpoint:string = '/mydreamz'
const publicDreamsEndpoint:string = '/getdreamz'
const interpretationEndpoint:string = '/interpretations'

function makeClient(config: Parameters<typeof axios.create>[0]) {
    const client = axios.create(config);
    client.interceptors.response.use(response => {
        if (response.status !== 204 && !String(response.headers['content-type'] || '').includes('application/json')) {
            throw new Error('Dreamzy is still starting or temporarily unavailable. Please try again shortly.');
        }
        return response;
    });
    return client;
}

function requestError(err: unknown): string {
    if (axios.isAxiosError(err)) {
        const serverError = err.response?.data?.error;
        if (typeof serverError === 'string' && serverError) return serverError;
        if (!err.response) return 'Unable to reach Dreamzy. The server may be waking up; please try again shortly.';
        return 'Dreamzy could not complete the request. Please try again.';
    }
    return err instanceof Error ? err.message : 'Something went wrong';
}

const apiClientNoAuth = () => makeClient({
    baseURL: baseURL,
    timeout
})
const apiClientBasicAuth = (username:string, password:string) => makeClient({
    baseURL: baseURL,
    timeout,
    headers: {
        Authorization: 'Basic ' + btoa(Array.from(new TextEncoder().encode(username + ':' + password), char => String.fromCharCode(char)).join(''))
    }
})
const apiClientTokenAuth = (token:string) => makeClient({
    baseURL: baseURL,
    timeout,
    headers: {
        Authorization: 'Bearer ' + token
    }
})
type APIResponse<T> = {
    data?: T,
    error?: string
    status?: number
}

async function register(newUserData:UserFormDataType): Promise<APIResponse<UserType>> {
    let data;
    let error;
    const registerData = {
        "firstName": newUserData.first_name,
        "lastName": newUserData.last_name,
        "email": newUserData.email,
        "username": newUserData.username,
        "password": newUserData.password,
    }
    try{
        const response = await apiClientNoAuth().post(userEndpoint, registerData);
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }
}
async function login(username: string, password: string): Promise<APIResponse<TokenType>> {
    let data;
    let error;
    try{
        const response = await apiClientBasicAuth(username, password).get(tokenEndpoint);
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }
}

async function getMe(token: string): Promise<APIResponse<UserType>> {
    try {
        const response = await apiClientTokenAuth(token).get(userEndpoint + '/me');
        return { data: response.data, status: response.status };
    } catch (err) {
        return { error: requestError(err), status: axios.isAxiosError(err) ? err.response?.status : undefined };
    }
}  

async function getAllDreams(token: string): Promise<APIResponse<DreamType[]>> {
    let data;
    let error;
    try{
        const response = await apiClientTokenAuth(token).get(publicDreamsEndpoint);
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }
}

async function getUserDreams(token:string): Promise<APIResponse<DreamType[]>> {
    let data;
    let error;
    try{
        const response = await apiClientTokenAuth(token).get(userDreamsEndpoint);
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }
}

async function editDreamById(token:string,dreamId:number, dream:DreamFormDataType): Promise<APIResponse<DreamType>> {
    let data;
    let error;
    const dreamData = {
        "dream": dream.dream,
        "sleepStart": dream.sleepStart,
        "sleepEnd": dream.sleepEnd,
        "exclusivity": dream.isPublic,
        "keywords": dream.keywords
    }
    try{
        const response = await apiClientTokenAuth(token).put(userDreamsEndpoint + '/' + dreamId, dreamData);
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }
}
async function getDreamById(token:string, dreamId:number): Promise<APIResponse<DreamType>> {
    let data;
    let error;
    try{
        const response = await apiClientTokenAuth(token).get(userDreamsEndpoint + '/' + dreamId);
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }

}
async function getPublicDreamById(token:string, dreamId:number): Promise<APIResponse<DreamType>> {
    try {
        const response = await apiClientTokenAuth(token).get(publicDreamsEndpoint + '/' + dreamId);
        return { data: response.data, status: response.status };
    } catch (err) {
        return { error: requestError(err), status: axios.isAxiosError(err) ? err.response?.status : undefined };
    }
}

async function createDream(token:string, dream:DreamFormDataType): Promise<APIResponse<DreamType>> {
    let data;
    let error;
    const dreamData = {
        "dream": dream.dream,
        "sleepStart": dream.sleepStart,
        "sleepEnd": dream.sleepEnd,
        "exclusivity": dream.isPublic,
        "keywords": dream.keywords
    }
    try{
        const response = await apiClientTokenAuth(token).post(userDreamsEndpoint, dreamData);
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }

}
async function likeDream(token: string, dreamId:number):Promise<APIResponse<DreamType>> {
    let data;
    let error;
    try{
        const response = await apiClientTokenAuth(token).post(publicDreamsEndpoint + '/' + dreamId + '/sendlike');
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }
}

async function deleteDreamById(token:string, dreamId:number): Promise<APIResponse<DreamType>> {
    let data;
    let error;
    try{
        const response = await apiClientTokenAuth(token).delete(userDreamsEndpoint + '/' + dreamId);
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }
}
async function addInterpretation(token:string,  interpretation:InterpretationFormDataType): Promise<APIResponse<InterpretationType>> {
    let data;
    let error;
   const interpData = {
    dreamId: interpretation.dreamId,
    interpretation: interpretation.interpretation
   }
    try{
        const response = await apiClientTokenAuth(token).post(interpretationEndpoint,interpData);
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }
}
async function updateUserData(token: string, updatedUserData:Partial<UserFormDataType>): Promise<APIResponse<UserType>> {
    let data;
    let error;
    const convertUserData = {
        "first_name": updatedUserData.first_name,
        "last_name": updatedUserData.last_name,
        "email": updatedUserData.email,
        "username": updatedUserData.username,
        
    }
    try{
        const response = await apiClientTokenAuth(token).put(userEndpoint, convertUserData);
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }
}
async function updateInterpretation(token: string, interpretationId:number, interpretation:InterpretationFormDataType): Promise<APIResponse<InterpretationType>> {
    let data;
    let error;
    try{
        const response = await apiClientTokenAuth(token).put(interpretationEndpoint + '/' + interpretationId, interpretation);
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }
}

async function deleteUserData(token: string): Promise<APIResponse<string>> {
    let data;
    let error;
    try{
        const response = await apiClientTokenAuth(token).delete(userEndpoint);
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }
}
async function addFriend(token: string, userId:number, friendId:number): Promise<APIResponse<string>> {
    let data;
    let error;
    try{
        const response = await apiClientTokenAuth(token).post(userEndpoint + '/' + userId + '/friends/' + friendId);
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }
}

async function sendMessage(token: string,userId:number, message:MessageDataType): Promise<APIResponse<string>> {
    let data;
    let error;
    try{
        const response = await apiClientTokenAuth(token).post(userEndpoint + '/messages/' + userId, message);
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }
}

async function getMessages(token: string, userId: number): Promise<APIResponse<ReceivedMessageDataType[]>> {
    let data;
    let error;
    try{
        const response = await apiClientTokenAuth(token).get(userEndpoint + '/messages/' + userId);
        data = response.data
    } catch(err) {
        error = requestError(err)
    }
    return { data, error }
}
async function requestPasswordReset(email:string):Promise<APIResponse<{message:string}>> {
    try {
        const response=await apiClientNoAuth().post('/auth/forgot-password',{email});
        return {data:response.data};
    } catch(err){return {error:requestError(err)};}
}

async function resetPassword(token:string,password:string):Promise<APIResponse<{message:string}>> {
    try {
        const response=await apiClientNoAuth().post('/auth/reset-password',{token,password});
        return {data:response.data};
    } catch(err){return {error:requestError(err)};}
}

export {
    requestPasswordReset,
    resetPassword,
    register,
    login,
    getMe,
    getAllDreams,
    getUserDreams,
    createDream,
    getDreamById,
    getPublicDreamById,
    editDreamById,
    deleteDreamById,
    addInterpretation,
    updateInterpretation,
    updateUserData,
    likeDream,
    deleteUserData,
    addFriend,
    sendMessage,
    getMessages
}


