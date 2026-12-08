import StyledButton from "@/components/styledButton";
import StyledLabel from "@/components/styledLabel";
import { ImageInfoEditable, MAX_PHOTOS_LIMIT } from "@/definitions/media";
import {
  fetchCameraRollImagesInfo,
  LocalAssetRecord,
} from "@/utility_functions/images/mediaLoader";
import {
  BottomSheetModal,
  useBottomSheetScrollableCreator,
} from "@gorhom/bottom-sheet";
import { FlashList, ListRenderItemInfo } from "@shopify/flash-list";
import { useColorScheme, vars } from "nativewind";
import React, {
  forwardRef,
  useCallback,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  View,
  Image,
  TouchableOpacity,
  Dimensions,
  ScrollViewProps,
  ActivityIndicator,
} from "react-native";
import CustomBottomSheetBackdrop from "../general/backdrop";
import CustomBackground from "@/components/bottom_sheet/general/customBackground";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import {
  getThemeFontColor,
  getThemeHighlightColor,
} from "@/utility_functions/themeColor";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import ImageManager from "@/components/images/imageManager";

interface ImagePickerProps {
  initialImages: ImageInfoEditable[];
  selectedImages: ImageInfoEditable[]; // Controlled state tracking active checked IDs
  setSelectedImages: (value: React.SetStateAction<ImageInfoEditable[]>) => void;
  onToggleAsset: (asset: LocalAssetRecord) => void;
  disabled?: boolean;
}

const { width } = Dimensions.get("window");
const COLUMN_SIZE = width / 3 - 6; // Perfectly fits 3 items across a responsive row with room for padding

export const ImagePicker = ({
  initialImages,
  selectedImages,
  setSelectedImages,
  onToggleAsset,
  disabled = false,
}: ImagePickerProps) => {
  const [gallery, setGallery] = useState<LocalAssetRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const lastAssetId = useRef<string>(undefined);
  const { colorScheme } = useColorScheme();

  // Bottom sheet
  const createScrollableComponent = useBottomSheetScrollableCreator();
  const snapPoints = useMemo(() => ["70%"], []);
  const bottomSheetRef = useRef<BottomSheetModal>(null);
  const sheetIndexRef = useRef<number>(-1);

  const onPickImagesPress = () => {
    if (sheetIndexRef.current < 0) {
      bottomSheetRef.current?.present();
    } else {
      bottomSheetRef.current?.dismiss();
    }
  };

  const CustomScrollComponent = useMemo(() => {
    return forwardRef<any, ScrollViewProps>((props, ref) => {
      // Create the underlying scroll component base
      const scrollableElement = createScrollableComponent({ ...props, ref });

      // Inject the forwarded ref directly into the element tree
      return scrollableElement;
    });
  }, [createScrollableComponent]);

  const loadInitialGallery = async (refresh: boolean = false) => {
    if (!refresh && (gallery.length !== 0 || loading)) return;
    console.log("Getting initial images", gallery);
    setLoading(true);
    const initialImages = await fetchCameraRollImagesInfo();
    lastAssetId.current = initialImages.endCursor;
    setGallery(initialImages.assets);
    setLoading(false);
  };

  const renderItem = useCallback(
    ({ item }: ListRenderItemInfo<LocalAssetRecord>) => {
      const selectedIndex = selectedImages.findIndex(
        (val) => !val.isExisting && val.localAssetId === item.localAssetId,
      );
      const isChecked = selectedIndex !== -1;
      const isCompressing =
        selectedImages[selectedIndex] &&
        !selectedImages[selectedIndex].isExisting &&
        selectedImages[selectedIndex].isCompressing;

      return (
        <View className="relative aspect-square flex-1 items-center justify-center">
          {isChecked && !isCompressing && (
            <View className="absolute right-2 top-2 z-10 items-center justify-center rounded-lg bg-black/10 px-[1px]">
              <FontAwesome
                name="check"
                size={24}
                color={getThemeHighlightColor(colorScheme)}
              />
            </View>
          )}
          {isChecked && isCompressing && (
            <View className="absolute right-1/2 top-1/2 z-10 -translate-y-1/2 translate-x-1/2">
              <ActivityIndicator
                size="large"
                color={getThemeHighlightColor(colorScheme)}
              />
            </View>
          )}
          <TouchableOpacity
            onPress={() => onToggleAsset(item)}
            activeOpacity={0.8}
          >
            {/* Image Frame */}
            <Image
              style={vars({
                "--column-width": `${COLUMN_SIZE}px`,
              })}
              source={{ uri: item.uri }}
              className={`h-[--column-width] w-[--column-width]`}
            />
          </TouchableOpacity>
        </View>
      );
    },
    [selectedImages, colorScheme],
  );

  const handleEndReached = async () => {
    if (loading) return;
    setLoading(true);
    const newImages = await fetchCameraRollImagesInfo(40, lastAssetId.current);
    lastAssetId.current = newImages.endCursor;
    setGallery((prev) => [...prev, ...newImages.assets]);
    setLoading(false);
  };

  const emptyGalleryComponent = useMemo(
    () => (
      <View className="flex flex-1 items-center justify-start p-4">
        <StyledLabel label="No images to display." />
        <StyledLabel
          label="Have images? Check allowed permissions for the ODBM Literacy app in device settings."
          className="text-slate-400"
        />
      </View>
    ),
    [],
  );

  const listFooterComponent = useMemo(
    () =>
      loading ? (
        <ActivityIndicator
          size="large"
          color={getThemeFontColor(colorScheme)}
          className="pb-safe"
        />
      ) : undefined,
    [loading, colorScheme],
  );

  return (
    <>
      <StyledButton
        disabled={disabled}
        label={
          <StyledLabel
            label={`Pick Images (${selectedImages.length}/${MAX_PHOTOS_LIMIT})`}
          />
        }
        onPress={() => {
          onPickImagesPress();
          loadInitialGallery();
        }}
      />
      <BottomSheetModal
        ref={bottomSheetRef}
        snapPoints={snapPoints}
        backdropComponent={CustomBottomSheetBackdrop}
        backgroundComponent={CustomBackground}
        enableOverDrag={true}
        enableDynamicSizing={false}
      >
        {!loading && gallery.length === 0 && emptyGalleryComponent}
        <View className="min-h-14 flex-row items-center justify-start px-4">
          <MaterialIcons
            name="close"
            size={35}
            color={getThemeFontColor(colorScheme)}
            onPress={() => bottomSheetRef.current?.dismiss()}
          />
          <View className="mx-3 flex-1 items-center justify-center">
            <ImageManager
              disabled={disabled}
              initialImages={initialImages}
              images={selectedImages}
              setImages={setSelectedImages}
            />
          </View>
          <MaterialIcons
            name="refresh"
            size={30}
            color={getThemeFontColor(colorScheme)}
            onPress={() => loadInitialGallery(true)}
          />
        </View>
        <FlashList
          numColumns={3}
          data={gallery}
          renderItem={renderItem}
          renderScrollComponent={CustomScrollComponent}
          extraData={selectedImages}
          onEndReached={handleEndReached}
          ListFooterComponent={listFooterComponent}
        />
      </BottomSheetModal>
    </>
  );
};
