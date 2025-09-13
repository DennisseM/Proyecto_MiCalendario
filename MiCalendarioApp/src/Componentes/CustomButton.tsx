import React from "react";
import { TouchableOpacity,  Text , StyleSheet} from "react-native";
//import { StyleSheet } from "react-native/types_generated/index";

type Props = {
    title: String;
    onPress: () => void;
    variant?: 'primary' | 'secundary' | 'tertiary';
}

//componenetes con props
export default function CustomButton ({title, onPress, variant = 'primary'}: Props){
    const styles = getStyles(variant);
    

    return(
    <TouchableOpacity onPress={onPress} style={styles.button}>
        <Text style={styles.text}>{title}</Text>
      </TouchableOpacity>);

}
//funcion con parametros para genrar estilo
const getStyles = (variant: 'primary' | 'secundary' | 'tertiary') =>{
    return StyleSheet.create({
        button: {
      paddingVertical: 14,
      paddingHorizontal: 24,
      margin: 10,
      borderRadius: 12,
      backgroundColor:
        variant === 'primary' ? '#e91e63' :
        variant === 'secundary' ? '#93659cff' :
        '#dfdff7',
      borderWidth: variant === 'tertiary' ? 1 : 0,
      borderColor: variant === 'tertiary' ? '#ccc' : 'transparent',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 4,
      elevation: 3,
    },
    text: {
      color:
        variant === 'primary' || variant === 'secundary' ? '#ededf7' :
        '#010117',
      fontWeight: '600',
      fontSize: 16,
      letterSpacing: 0.5,
        },
    })

}
