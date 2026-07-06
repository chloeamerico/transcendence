//status : le code HTTP renvoyé par le backend
//error : le message brut éventuel renvoyé par le backend : pas obligatoire)

export function handleErrorMessage(status: number, error?:string) {

    if(status === 400) {
        if (error === 'Données manquantes')
            return "connexion.error_messages.missing_data";
    }
    else if (status === 401) {
        if (error === "email doesn't exist")
            return "connexion.error_messages.user_non_existent";
        else if (error === 'wrong password')
            return "connexion.error_messages.wrong_password";
    }
    else if (status === 409) {
        if (error === "email already exist")
            return "connexion.error_messages.email_exists";
    }

    else if (status === 500) {
        return "connexion.error_messages.server_error";
    }

    return "connexion.error_messages.technical_error";

}