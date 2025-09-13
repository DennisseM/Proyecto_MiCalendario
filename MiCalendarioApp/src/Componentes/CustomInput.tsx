import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { KeyboardTypeOptions } from "react-native";
import  Icon  from "react-native-vector-icons/FontAwesome";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import { i18n } from "../contexts/LanguageContext";



//las props son un objeto, propiedades que recibe el componente
type Props = {
    value: string;
    type?: 'text' | 'contraseña' | 'correo' | 'number' | 'numeric' ;
    onChange: (text: string) => void;
    required?: boolean;
    title: string;
}

export default function CustomInput ({value, title, type= "text", onChange, required}: Props){
       
    //Determina si el campo es de tipo contraseña
    const isPasswordField = type ==="contraseña";
    //Estado para controlar si el texto esta oculto o visible
    const [isSecureText, setIsSecureText] = useState(isPasswordField);
    
    //Define el tipo de teclado segun el tipo de campo
    const keyboardType: KeyboardTypeOptions = 
            type === "correo" ? "email-address":
            type === "number" ? "number-pad":
            type === "numeric" ? "numeric":
            "default";

    //Funcion para validar el contenido del capmpo
    const getError =()=>{
        //validacion de campos obligatorios
        if (required && !value) return i18n.t('fieldRequired');
        //validacion si el correo tiene @
        if (type === "correo" && !value.includes("@")) return i18n.t('invalidEmail');
        //evaluar longitud de contraseña
        if (type === "contraseña" && value.length<4) return i18n.t('passwordMustBeStronger');
    }
    const error = getError();
    return(
        /*Contenedor del input con estilo y borde rojo si hay error*/
        <View>        
        <View style = {[styles.inputContainer, error && styles.inputError]} >
            {/**Campo de texto */}
            <TextInput style= {styles.input} placeholder={title} value={value} onChangeText={onChange}
            secureTextEntry = {isSecureText}
            keyboardType= {keyboardType}
            />
            {/**Icono de ojo que alterna visibilidad */}
            {isPasswordField && (
          <MaterialIcons
            name={isSecureText ? "visibility-off" : "visibility"}
            size={24}
            color="#000"
            onPress={() => setIsSecureText(!isSecureText)}
            style={{ paddingLeft: 8 }}
          />
        )}
            </View>
            {error && <Text style= {styles.error}>{error}</Text>}
           
        </View>
    
        
    );
};

//Estilo del componente
const styles = StyleSheet.create(
    {
        input: {
            flex: 1,
            paddingVertical: 12,
            fontSize: 15,
            color: '#000',
            borderColor: '#000'
        },
        inputError: {
            borderColor: 'red'
        },
        error: {
            color: 'red'
        },
        inputContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            borderWidth: 1,
            borderRadius: 5,
            paddingHorizontal: 12,
            backgroundColor: '#f9f9f9ff'
        }
        
    }
)