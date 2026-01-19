import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import LoginScreen from "../screens/LoginScreen";
import RegisterScreen from "../screens/RegisterScreen";
import HomeScreen from "../screens/HomeScreen";
import ProfileScreen from "../screens/ProfileScreen";
import AddWeightScreen from "../screens/AddWeightScreen";
import WeightScreen from "../screens/WeightScreen";
import AddFoodScreen from "../screens/AddFoodScreen";
import FoodLibraryScreen from "../screens/FoodLibraryScreen";
import AddLibraryFoodScreen from "../screens/AddLibraryFoodScreen";
import NutritionScreen from "../screens/NutritionScreen";
import WaterScreen from "../screens/WaterScreen";
import AddWaterScreen from "../screens/AddWaterScreen";

import DiaryScreen from "../screens/DiaryScreen";
import AddDiaryScreen from "../screens/AddDiaryScreen";

import HeartRateScreen from "../screens/HeartRateScreen";
import AddHeartRateScreen from "../screens/AddHeartRateScreen";


const HeartStack = createNativeStackNavigator();

function HeartStackNavigator() {
  return (
    <HeartStack.Navigator screenOptions={{ headerTitleAlign: "center" }}>
      <HeartStack.Screen name="HeartMain" component={HeartRateScreen} options={{ title: "Nhịp tim" }} />
      <HeartStack.Screen name="AddHeartRate" component={AddHeartRateScreen} options={{ title: "Nhập nhịp tim" }} />
    </HeartStack.Navigator>
  );
}

import { useAuth } from "../context/AuthContext";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const WeightStack = createNativeStackNavigator();

function WeightStackNavigator() {
  return (
    <WeightStack.Navigator screenOptions={{ headerTitleAlign: "center" }}>
      <WeightStack.Screen
        name="WeightMain"
        component={WeightScreen}
        options={{ title: "Theo dõi cân nặng" }}
      />
      <WeightStack.Screen
        name="AddWeight"
        component={AddWeightScreen}
        options={{ title: "Thêm / Sửa cân nặng" }}
      />
    </WeightStack.Navigator>
  );
}

const NutritionStack = createNativeStackNavigator();

function NutritionStackNavigator() {
  return (
    <NutritionStack.Navigator screenOptions={{ headerTitleAlign: "center" }}>
      <NutritionStack.Screen name="NutritionMain" component={NutritionScreen} options={{ title: "Nutrition" }} />
      <NutritionStack.Screen name="AddFood" component={AddFoodScreen} options={{ title: "Thêm / Sửa món" }} />
      <NutritionStack.Screen name="FoodLibrary" component={FoodLibraryScreen} options={{ title: "Food Library" }} />
      <NutritionStack.Screen name="AddLibraryFood" component={AddLibraryFoodScreen} options={{ title: "Thêm món mới" }} />
    </NutritionStack.Navigator>
  );
}

const WaterStack = createNativeStackNavigator();

function WaterStackNavigator() {
  return (
    <WaterStack.Navigator screenOptions={{ headerTitleAlign: "center" }}>
      <WaterStack.Screen name="WaterMain" component={WaterScreen} options={{ title: "Water" }} />
      <WaterStack.Screen name="AddWater" component={AddWaterScreen} options={{ title: "Thêm nước" }} />
    </WaterStack.Navigator>
  );
}

const DiaryStack = createNativeStackNavigator();

function DiaryStackNavigator() {
  return (
    <DiaryStack.Navigator screenOptions={{ headerTitleAlign: "center" }}>
      <DiaryStack.Screen name="DiaryMain" component={DiaryScreen} options={{ title: "Nhật ký" }} />
      <DiaryStack.Screen name="AddDiary" component={AddDiaryScreen} options={{ title: "Viết / Sửa" }} />
    </DiaryStack.Navigator>
  );
}



function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerTitleAlign: "center" }}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen 
        name="Nutrition" 
        component={NutritionStackNavigator}
        options={{ headerShown: false }}
      />
      <Tab.Screen 
        name="Weight" 
        component={WeightStackNavigator} 
        options={{ headerShown: false }}
      />
      <Tab.Screen 
        name="Water" 
        component={WaterStackNavigator}
        options={{ headerShown: false }}
      />
      <Tab.Screen name="Diary" component={DiaryStackNavigator} />
      
      <Tab.Screen name="Heart" component={HeartStackNavigator} />


      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { user } = useAuth();

  return (
    <Stack.Navigator screenOptions={{ headerTitleAlign: "center" }}>
      {user ? (
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}



