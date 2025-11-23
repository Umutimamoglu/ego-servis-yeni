// app/CustomSplash.tsx
import { Dimensions, Image, StyleSheet, View } from 'react-native';

const { width, height } = Dimensions.get('window');

const CustomSplash = () => {
    return (
        <View style={styles.container}>
            <Image
                source={require('../assets/images/splash3.png')}
                style={styles.image}
                resizeMode="contain"
            />

            <Text>
                umut branchi hiç gzel değil 
            </Text>
            <Text>
                pelin branchindeyiz beyletr
            </Text>
        </View>
    );
};

export default CustomSplash;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#D3372C', // splash3.png arka planına benzer kırmızı ton
        alignItems: 'center',
        justifyContent: 'center',
    },
    image: {
        width,
        height,
        resizeMode: 'contain',
    },
});